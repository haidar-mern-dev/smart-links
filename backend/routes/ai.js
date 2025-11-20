import express from "express";
import { authenticateToken, isAdmin } from "../middleware/auth.js";
import { generateDescription } from "../controllers/aiController.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = express.Router();

router.post(
  "/generate-description",
  authenticateToken,
  isAdmin,
  asyncHandler(generateDescription)
);

export default router;
