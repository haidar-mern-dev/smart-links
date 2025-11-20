import express from "express";
import { authenticateToken, isAdmin } from "../middleware/auth.js";
import {
  getSites,
  getSiteById,
  createSite,
  updateSite,
  deleteSite,
} from "../controllers/sitesController.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = express.Router();

router.get("/", asyncHandler(getSites));
router.get("/:id", asyncHandler(getSiteById));
router.post("/", authenticateToken, isAdmin, asyncHandler(createSite));
router.put("/:id", authenticateToken, isAdmin, asyncHandler(updateSite));
router.delete("/:id", authenticateToken, isAdmin, asyncHandler(deleteSite));

export default router;
