import express from "express";
import { runCode, runHiddenTestCases } from "../controllers/codeController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/run", runCode);
router.post("/run-tests", protect, runHiddenTestCases);

export default router;