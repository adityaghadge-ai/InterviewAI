import fs from "fs";
import Interview from "../models/Interview.js";
import { extractTextFromPDF } from "../services/pdfService.js";
import { analyzeResumeAgainstJD, generateInterviewQuestions } from "../services/geminiService.js";

export const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a PDF resume.",
      });
    }

    const { interviewId, jobDescription, questionCount } = req.body;

    if (!interviewId) {
      if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      return res.status(400).json({
        success: false,
        message: "Interview ID is required.",
      });
    }

    const interview = await Interview.findById(interviewId);

    if (!interview) {
      if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      return res.status(404).json({
        success: false,
        message: "Interview not found.",
      });
    }

    // Update job description if provided in request
    if (jobDescription) {
      interview.jobDescription = jobDescription;
    }

    const qCount = Number(questionCount) || interview.questionCount || 5;
    interview.questionCount = qCount;

    // Extract Resume Text from PDF
    const extractedText = await extractTextFromPDF(req.file.path);

    // Analyze Resume vs Job Description with Gemini
    const jdAnalysis = await analyzeResumeAgainstJD({
      resumeText: extractedText,
      jobDescription: interview.jobDescription,
      role: interview.role,
      experience: interview.experience,
    });

    interview.resume = {
      fileName: req.file.originalname,
      fileUrl: req.file.path,
      extractedText,
    };

    interview.jdMatchScore = jdAnalysis.jdMatchScore || 75;
    interview.matchingSkills = jdAnalysis.matchingSkills || [];
    interview.missingSkills = jdAnalysis.missingSkills || [];
    interview.resumeSummary = jdAnalysis.fitSummary || "";

    // Generate AI Questions based on Resume & JD
    const generatedQuestions = await generateInterviewQuestions({
      resumeText: extractedText,
      jobDescription: interview.jobDescription,
      role: interview.role,
      experience: interview.experience,
      interviewType: interview.interviewType,
      questionCount: qCount,
    });

    interview.questions = generatedQuestions.map((q) => ({
      question: q.question,
      category: q.category || "General",
      difficulty: q.difficulty || "Medium",
    }));

    await interview.save();

    // Clean up temporary uploaded file
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(200).json({
      success: true,
      message: "Resume & Job Description processed successfully.",
      jdAnalysis: {
        jdMatchScore: interview.jdMatchScore,
        matchingSkills: interview.matchingSkills,
        missingSkills: interview.missingSkills,
        fitSummary: interview.resumeSummary,
      },
      questions: interview.questions,
      interview,
    });
  } catch (error) {
    console.error("Resume Upload Error:", error);

    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({
      success: false,
      message: error.message || "Failed to process resume.",
    });
  }
};