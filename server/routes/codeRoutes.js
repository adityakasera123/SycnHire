import express from "express";
import {
  runCode,
  runHiddenTestCases,
  submitCandidateCode,
} from "../controllers/codeController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/run", runCode);
router.post("/run-tests", protect, runHiddenTestCases);
router.post("/submit", submitCandidateCode);

export default router;