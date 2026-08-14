import Interview from "../models/Interview.js";
import { evaluateAnswer } from "../services/geminiService.js";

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

    interview.currentQuestion++;

    await interview.save();

    res.json({
      success: true,
      evaluation,
      currentQuestion: interview.currentQuestion,
      completed: interview.currentQuestion >= interview.questions.length,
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