import express from "express";
import { signup, login, refreshToken } from "../controllers/authController.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = express.Router();

router.post("/signup", asyncHandler(signup));
router.post("/login", asyncHandler(login));
router.post("/refresh-token", asyncHandler(refreshToken));

export default router;
