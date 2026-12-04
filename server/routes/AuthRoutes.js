import express from "express";

import {
    registerUser,
    loginUser,
    refreshAccessToken,
    logoutUser,
    logoutAllSessions,
    updatePassword,
    forgotPassword,
    resetPassword,
    getSessions,
    revokeSession
} from "../controllers/AuthController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import validateMiddleware from "../middleware/validateMiddleware.js";

import {
    registerSchema,
    loginSchema,
    updatePasswordSchema,
    forgotPasswordSchema,
    resetPasswordSchema
} from "../validations/authValidation.js";

const router = express.Router();

// PUBLIC ROUTES
router.post(
    "/register",
    validateMiddleware(registerSchema),
    registerUser
);

router.post(
    "/login",
    validateMiddleware(loginSchema),
    loginUser
);

router.post(
    "/refresh",
    refreshAccessToken
);

router.post(
    "/forgot-password",
    validateMiddleware(forgotPasswordSchema),
    forgotPassword
);

router.post(
    "/reset-password",
    validateMiddleware(resetPasswordSchema),
    resetPassword
);

// PROTECTED ROUTES
router.post(
    "/logout",
    authMiddleware,
    logoutUser
);

router.post(
    "/logout-all",
    authMiddleware,
    logoutAllSessions
);

router.put(
    "/update-password",
    authMiddleware,
    validateMiddleware(updatePasswordSchema),
    updatePassword
);

router.get(
    "/sessions",
    authMiddleware,
    getSessions
);

router.delete(
    "/sessions/:sessionId",
    authMiddleware,
    revokeSession
);

export default router;