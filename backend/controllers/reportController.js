import Report from "../models/Report.js";
import Interview from "../models/Interview.js";
import { generateFinalReportFeedback } from "../services/geminiService.js";

export const createReport = async (req, res, next) => {
  try {
    const interview = await Interview.findById(req.params.interviewId);

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found",
      });
    }

    // Check if report already exists for this interview
    let existingReport = await Report.findOne({ interview: interview._id });
    if (existingReport) {
      return res.json({
        success: true,
        report: existingReport,
      });
    }

    let totalScore = 0;
    let totalFluency = 0;
    const answered = interview.questions.filter((q) => q.answer && q.answer.trim().length > 0);

    if (answered.length > 0) {
      answered.forEach((q) => {
        totalScore += q.score || 70;
        totalFluency += q.fluencyScore || 70;
      });
    }

    const answeredCount = answered.length || 1;
    const averageScore = answered.length > 0 ? Math.round(totalScore / answeredCount) : 65;
    const averageFluency = answered.length > 0 ? Math.round(totalFluency / answeredCount) : 70;
    const confidenceScore = req.body.confidenceScore || Math.min(100, Math.round(averageFluency * 0.95 + 10));
    const communicationScore = Math.round((averageFluency + confidenceScore) / 2);
    const jdMatch = interview.jdMatchScore || 75;
    const overallScore = Math.round(
      averageScore * 0.35 + communicationScore * 0.25 + confidenceScore * 0.15 + jdMatch * 0.25
    );

    const pillarScores = {
      confidence: confidenceScore,
      fluency: averageFluency,
      communication: communicationScore,
      technical: averageScore,
      jdMatchScore: jdMatch,
      overall: overallScore,
    };

    // Generate comprehensive feedback from Gemini AI
    const aiReport = await generateFinalReportFeedback({
      interview,
      questions: interview.questions,
      scores: pillarScores,
      jobDescription: interview.jobDescription,
    });

    const emotionTimeline = interview.questions.map((q, idx) => ({
      questionNumber: idx + 1,
      emotion: q.emotion || "neutral",
    }));

    const report = await Report.create({
      interview: interview._id,
      user: req.user._id,
      scores: pillarScores,
      jdAnalysis: {
        matchingSkills: interview.matchingSkills || [],
        missingSkills: interview.missingSkills || [],
        fitSummary: interview.resumeSummary || "",
      },
      speech: {
        wpm: req.body.wpm || 135,
        fillerWordCount: req.body.fillerWordCount || 3,
        averageResponseTime: req.body.averageResponseTime || 12,
      },
      emotions: {
        dominantEmotion: req.body.dominantEmotion || interview.overallEmotion || "Neutral",
        emotionTimeline,
      },
      strengths: aiReport.strengths || ["Technical clarity", "Good communication pace"],
      weaknesses: aiReport.weaknesses || ["Needs deeper edge-case handling"],
      feedback: aiReport.feedback || "Solid overall interview performance.",
      recommendations: aiReport.recommendations || ["Practice boundary condition coding"],
      careerInsights: aiReport.careerInsights || {
        hiringProbability: Math.min(96, Math.max(55, overallScore + 3)),
        salaryBenchmark: {
          minSalary: "$110,000",
          maxSalary: "$145,000",
          currency: "USD",
          marketPercentile: "78th Percentile",
        },
      },
      starMethodOverall: aiReport.starMethodOverall || {
        situationScore: 85,
        taskScore: 82,
        actionScore: 88,
        resultScore: 75,
      },
      interviewSummary: {
        totalQuestions: interview.questions.length,
        answeredQuestions: answered.length,
        interviewDuration: interview.duration || 600,
      },
    });

    res.status(201).json({
      success: true,
      report,
    });
  } catch (err) {
    next(err);
  }
};

export const getReportByInterview = async (req, res, next) => {
  try {
    const report = await Report.findOne({
      interview: req.params.interviewId,
    });

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found",
      });
    }

    res.json({
      success: true,
      report,
    });
  } catch (err) {
    next(err);
  }
};

export const getUserReports = async (req, res, next) => {
  try {
    const reports = await Report.find({
      user: req.user._id,
    })
      .populate("interview", "role experience interviewType createdAt")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      reports,
    });
  } catch (err) {
    next(err);
  }
};