import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";
import aiRateLimiter from "../middleware/aiRateLimiter.js";

import {
    workspaceChat
} from "../controllers/AIChatController.js";

const router = express.Router();

router.post(
    "/chat",
    authMiddleware,
    aiRateLimiter,
    workspaceChat
);

export default router;