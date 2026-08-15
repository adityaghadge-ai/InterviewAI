import mongoose from "mongoose";

const questionSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: true,
    },

    answer: {
      type: String,
      default: "",
    },

    category: {
      type: String,
      enum: ["HR", "Technical", "Behavioral", "Resume", "General"],
      default: "General",
    },

    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      default: "Medium",
    },

    score: {
      type: Number,
      default: null,
    },

    aiFeedback: {
      type: String,
      default: "",
    },

    // Time taken to answer this question (in seconds)
    timeTaken: {
      type: Number,
      default: 0,
    },

    // Emotion detected while answering
    emotion: {
      type: String,
      default: "",
    },

    // Speech fluency score for this answer
    fluencyScore: {
      type: Number,
      default: null,
    },

    // Code snippet for technical questions
    codeSnippet: {
      type: String,
      default: "",
    },

    conceptsMissed: [{ type: String }],
    suggestedAnswer: { type: String, default: "" },

    // AI Dynamic Follow-up & Copilot Hint Tracking
    isFollowUp: {
      type: Boolean,
      default: false,
    },

    hintsUsed: {
      type: Number,
      default: 0,
    },

    hintText: {
      type: String,
      default: "",
    },

    // STAR Method Evaluation Breakdown
    starBreakdown: {
      situation: { type: Number, default: 80 },
      task: { type: Number, default: 80 },
      action: { type: Number, default: 80 },
      result: { type: Number, default: 80 },
      feedback: { type: String, default: "" },
    },

    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const interviewSchema = new mongoose.Schema(
  {
    // Owner
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Interview Details
    role: {
      type: String,
      required: true,
      trim: true,
    },

    experience: {
      type: String,
      default: "Fresher",
    },

    interviewType: {
      type: String,
      enum: ["HR", "Technical", "Mixed"],
      default: "Mixed",
    },

    // Job Description & JD Matching
    jobDescription: {
      type: String,
      default: "",
    },

    jdMatchScore: {
      type: Number,
      default: 0,
    },

    matchingSkills: [{ type: String }],
    missingSkills: [{ type: String }],
    resumeSummary: { type: String, default: "" },

    // Resume Information
    resume: {
      fileName: {
        type: String,
        default: "",
      },

      fileUrl: {
        type: String,
        default: "",
      },

      extractedText: {
        type: String,
        default: "",
      },
    },

    // AI Generated Questions
    questions: [questionSchema],

    // Dynamic Question Count
    questionCount: {
      type: Number,
      default: 5,
    },

    // Current Question Index
    currentQuestion: {
      type: Number,
      default: 0,
    },

    // Overall Interview Statistics
    totalScore: {
      type: Number,
      default: 0,
    },

    averageFluency: {
      type: Number,
      default: 0,
    },

    overallEmotion: {
      type: String,
      default: "",
    },

    overallFeedback: {
      type: String,
      default: "",
    },

    // Interview Status
    status: {
      type: String,
      enum: ["pending", "in-progress", "completed"],
      default: "pending",
    },

    // Interview Timing
    startedAt: {
      type: Date,
    },

    endedAt: {
      type: Date,
    },

    // Duration in seconds
    duration: {
      type: Number,
      default: 0,
    },

    // Optional Recording
    videoUrl: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Interview", interviewSchema);