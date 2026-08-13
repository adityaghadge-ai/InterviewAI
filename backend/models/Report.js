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