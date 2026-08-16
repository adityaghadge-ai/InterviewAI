import express from "express";
import {
  createInterview,
  addQuestionAnswer,
  endInterview,
  getUserInterviews,
  getInterviewById,
  requestQuestionHint,
  getNextQuestion,
  clarifyQuestion,
} from "../controllers/interviewController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect); // all interview routes require auth

router.post("/", createInterview);
router.get("/", getUserInterviews);
router.get("/:id", getInterviewById);
router.post("/:id/answer", addQuestionAnswer);
router.post("/:id/hint", requestQuestionHint);
router.post("/:id/clarify", clarifyQuestion);
router.put("/:id/end", endInterview);
router.get("/:id/next-question", getNextQuestion);

export default router;