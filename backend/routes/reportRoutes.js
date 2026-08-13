import express from "express";
import {
  createReport,
  getReportByInterview,
  getUserReports,
} from "../controllers/reportController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.post("/:interviewId", createReport);
router.get("/:interviewId", getReportByInterview);
router.get("/", getUserReports);

export default router;