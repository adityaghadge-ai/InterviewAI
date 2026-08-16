import Interview from "../models/Interview.js";
import {
  evaluateAnswer,
  generateFollowUpQuestion,
  generateQuestionHint,
  generateClarification,
} from "../services/geminiService.js";

export const createInterview = async (req, res, next) => {
  try {
    const { role, experience, interviewType, jobDescription, questionCount } = req.body;

    const interview = await Interview.create({
      user: req.user._id,
      role,
      experience,
      interviewType: interviewType || "Mixed",
      jobDescription: jobDescription || "",
      questionCount: Number(questionCount) || 5,
      status: "in-progress",
      startedAt: new Date(),
      questions: [],
    });

    res.status(201).json({
      success: true,
      interview,
    });
  } catch (err) {
    next(err);
  }
};

export const addQuestionAnswer = async (req, res, next) => {
  try {
    const { answer, emotion, fluencyScore, timeTaken, codeSnippet } = req.body;

    const interview = await Interview.findById(req.params.id);

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found",
      });
    }

    if (interview.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const index = interview.currentQuestion;

    if (index >= interview.questions.length) {
      return res.status(400).json({
        success: false,
        message: "Interview already completed",
      });
    }

    const currentQ = interview.questions[index];

    // Evaluate answer with Gemini AI live
    const evaluation = await evaluateAnswer({
      question: currentQ.question,
      answer,
      category: currentQ.category,
      jobDescription: interview.jobDescription,
      codeSnippet: codeSnippet || "",
    });

    currentQ.answer = answer || "(No spoken response)";
    currentQ.emotion = emotion || "neutral";
    currentQ.fluencyScore = fluencyScore ?? 75;
    currentQ.timeTaken = timeTaken || 0;
    currentQ.codeSnippet = codeSnippet || "";
    currentQ.score = evaluation.score;
    currentQ.aiFeedback = evaluation.aiFeedback;
    currentQ.conceptsMissed = evaluation.conceptsMissed || [];
    currentQ.suggestedAnswer = evaluation.suggestedAnswer || "";
    currentQ.starBreakdown = evaluation.starBreakdown || {
      situation: 85, task: 80, action: 88, result: 75, feedback: "Solid STAR structure."
    };

    // Check if we should insert a dynamic AI Follow-Up Question
    let followUpAdded = false;
    if (!currentQ.isFollowUp && interview.questions.length < 15 && (answer.length > 20 || codeSnippet.length > 20)) {
      try {
        const followUpData = await generateFollowUpQuestion({
          question: currentQ.question,
          answer: answer || codeSnippet,
          category: currentQ.category,
          role: interview.role,
        });

        if (followUpData?.shouldAskFollowUp && followUpData.question) {
          interview.questions.splice(index + 1, 0, {
            question: followUpData.question,
            category: followUpData.category || currentQ.category,
            difficulty: followUpData.difficulty || "Hard",
            isFollowUp: true,
          });
          followUpAdded = true;
        }
      } catch (fErr) {
        console.warn("Follow-up generation skipped:", fErr.message);
      }
    }

    interview.currentQuestion++;

    await interview.save();

    res.json({
      success: true,
      evaluation,
      followUpAdded,
      currentQuestion: interview.currentQuestion,
      totalQuestions: interview.questions.length,
      completed: interview.currentQuestion >= interview.questions.length,
    });
  } catch (err) {
    next(err);
  }
};

export const requestQuestionHint = async (req, res, next) => {
  try {
    const interview = await Interview.findById(req.params.id);
    if (!interview) return res.status(404).json({ success: false, message: "Interview not found" });

    const index = interview.currentQuestion;
    if (index >= interview.questions.length) {
      return res.status(400).json({ success: false, message: "Interview completed" });
    }

    const currentQ = interview.questions[index];
    if (currentQ.hintText) {
      return res.json({ success: true, hint: currentQ.hintText, hintsUsed: currentQ.hintsUsed });
    }

    const hint = await generateQuestionHint({
      question: currentQ.question,
      category: currentQ.category,
      codeSnippet: req.body?.codeSnippet || "",
    });

    currentQ.hintsUsed = (currentQ.hintsUsed || 0) + 1;
    currentQ.hintText = hint;
    await interview.save();

    res.json({
      success: true,
      hint,
      hintsUsed: currentQ.hintsUsed,
    });
  } catch (err) {
    next(err);
  }
};

export const getNextQuestion = async (req, res, next) => {
  try {
    const interview = await Interview.findById(req.params.id);

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found",
      });
    }

    if (interview.currentQuestion >= interview.questions.length) {
      return res.json({
        success: true,
        completed: true,
      });
    }

    const question = interview.questions[interview.currentQuestion];

    res.json({
      success: true,
      completed: false,
      currentQuestion: interview.currentQuestion,
      totalQuestions: interview.questions.length,
      question,
    });
  } catch (err) {
    next(err);
  }
};

export const endInterview = async (req, res, next) => {
  try {
    let interview;
    try {
      interview = await Interview.findById(req.params.id);
    } catch (dbErr) {
      return res.status(404).json({
        success: false,
        message: "Interview not found or invalid ID format",
      });
    }

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found",
      });
    }

    if (interview.user && req.user && interview.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized to end this interview",
      });
    }

    interview.status = "completed";
    interview.endedAt = new Date();

    if (interview.startedAt) {
      interview.duration = Math.floor(
        (interview.endedAt - interview.startedAt) / 1000
      );
    }

    if (req.body?.videoUrl) {
      interview.videoUrl = req.body.videoUrl;
    }

    await interview.save();

    res.json({
      success: true,
      interview,
    });
  } catch (err) {
    next(err);
  }
};

export const getUserInterviews = async (req, res, next) => {
  try {
    const interviews = await Interview.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      interviews,
    });
  } catch (err) {
    next(err);
  }
};

export const getInterviewById = async (req, res, next) => {
  try {
    const interview = await Interview.findById(req.params.id);

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found",
      });
    }

    res.json({
      success: true,
      interview,
    });
  } catch (err) {
    next(err);
  }
};

// ============================================================
// Two-Way Conversational Clarification from Candidate to AI
// POST /interviews/:id/clarify
// ============================================================
export const clarifyQuestion = async (req, res, next) => {
  try {
    const { userQuery, conversationHistory } = req.body;

    const interview = await Interview.findById(req.params.id);
    if (!interview) {
      return res.status(404).json({ success: false, message: "Interview not found" });
    }

    // Get the current active question
    const currentQuestion = interview.questions?.find(
      (q) => !q.answer || q.answer.trim() === ""
    ) || interview.questions?.[interview.questions.length - 1];

    if (!userQuery?.trim()) {
      return res.status(400).json({ success: false, message: "userQuery is required" });
    }

    const aiResponse = await generateClarification({
      question: currentQuestion?.question || "the current interview question",
      category: currentQuestion?.category || "General",
      role: interview.role,
      userQuery: userQuery.trim(),
      conversationHistory: conversationHistory || [],
    });

    res.json({
      success: true,
      response: aiResponse,
    });
  } catch (err) {
    next(err);
  }
};