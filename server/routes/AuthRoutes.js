import express from "express";

import {
    registerUser,
    loginUser,
    updatePassword,
    logoutUser
} from "../controllers/AuthController.js";

import validateMiddleware from "../middleware/validateMiddleware.js";

import {
    registerSchema,
    loginSchema,
    updatePasswordSchema
} from "../validations/authValidation.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// REGISTER
router.post(
    "/register",
    validateMiddleware(registerSchema),
    registerUser
);

// LOGIN
router.post(
    "/login",
    validateMiddleware(loginSchema),
    loginUser
);

// UPDATE PASSWORD
router.put(
    "/update-password",
    authMiddleware,
    validateMiddleware(updatePasswordSchema),
    updatePassword
);

// LOGOUT
router.post(
    "/logout",
    authMiddleware,
    logoutUser
);

export default router;