import express from "express";

import {
    createTask,
    getTasks,
    updateTask,
    deleteTask
} from "../controllers/TaskController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Authentication required for all task routes
router.use(authMiddleware);

// Create task
router.post("/", createTask);

// Get all tasks
router.get("/", getTasks);

// Update task
router.put("/:id", updateTask);

// Delete task
router.delete("/:id", deleteTask);

export default router;