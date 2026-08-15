import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
  {
    interview: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Interview",
      required: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Overall Scores
    scores: {
      confidence: {
        type: Number,
        min: 0,
        max: 100,
        default: 0,
      },

      fluency: {
        type: Number,
        min: 0,
        max: 100,
        default: 0,
      },

      communication: {
        type: Number,
        min: 0,
        max: 100,
        default: 0,
      },

      technical: {
        type: Number,
        min: 0,
        max: 100,
        default: 0,
      },

      jdMatchScore: {
        type: Number,
        min: 0,
        max: 100,
        default: 0,
      },

      overall: {
        type: Number,
        min: 0,
        max: 100,
        default: 0,
      },
    },

    // Job Description & Skill Match Analysis
    jdAnalysis: {
      matchingSkills: [{ type: String }],
      missingSkills: [{ type: String }],
      fitSummary: { type: String, default: "" },
    },

    // Speech Analytics
    speech: {
      wpm: {
        type: Number,
        default: 0,
      },

      fillerWordCount: {
        type: Number,
        default: 0,
      },

      averageResponseTime: {
        type: Number,
        default: 0,
      },
    },

    // Emotion Analytics
    emotions: {
      dominantEmotion: {
        type: String,
        default: "",
      },

      emotionTimeline: [
        {
          questionNumber: Number,
          emotion: String,
        },
      ],
    },

    // AI Analysis
    strengths: [
      {
        type: String,
      },
    ],

    weaknesses: [
      {
        type: String,
      },
    ],

    feedback: {
      type: String,
      default: "",
    },

    recommendations: [
      {
        type: String,
      },
    ],

    // Career Insights & Hiring Predictor
    careerInsights: {
      hiringProbability: {
        type: Number,
        default: 82,
      },
      salaryBenchmark: {
        minSalary: { type: String, default: "$110,000" },
        maxSalary: { type: String, default: "$145,000" },
        currency: { type: String, default: "USD" },
        marketPercentile: { type: String, default: "78th Percentile" },
      },
    },

    // STAR Method Overall Assessment
    starMethodOverall: {
      situationScore: { type: Number, default: 85 },
      taskScore: { type: Number, default: 82 },
      actionScore: { type: Number, default: 88 },
      resultScore: { type: Number, default: 75 },
    },

    // Interview Summary
    interviewSummary: {
      totalQuestions: {
        type: Number,
        default: 0,
      },

      answeredQuestions: {
        type: Number,
        default: 0,
      },

      interviewDuration: {
        type: Number,
        default: 0,
      },
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Report", reportSchema);