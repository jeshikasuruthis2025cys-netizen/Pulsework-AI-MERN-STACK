import "dotenv/config";

import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

import connectDB from "./config/db.js";

import AuthRoutes from "./routes/AuthRoutes.js";
import TaskRoutes from "./routes/TaskRoutes.js";
import UploadRoutes from "./routes/UploadRoutes.js";

const app = express();

const PORT = process.env.PORT || 5000;

// =====================================
// SECURITY MIDDLEWARE
// =====================================

app.use(helmet());

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));

app.use(express.json({
    limit: "10mb"
}));

app.use(express.urlencoded({
    extended: true,
    limit: "10mb"
}));

// =====================================
// RATE LIMITER
// =====================================

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: {
        success: false,
        message: "Too many requests. Please try again later."
    }
});

app.use("/api", limiter);

// =====================================
// HOME ROUTE
// =====================================

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to PulseWorks AI Backend",
        status: "Running"
    });
});

// =====================================
// API ROUTES
// =====================================

// AUTHENTICATION
app.use("/api/auth", AuthRoutes);

// TASK MANAGEMENT
app.use("/api/tasks", TaskRoutes);

// FILE UPLOAD
app.use("/api/upload", UploadRoutes);

// =====================================
// 404 ROUTE
// Keep this AFTER all API routes
// =====================================

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found",
        path: req.originalUrl
    });
});

// =====================================
// ERROR HANDLER
// =====================================

app.use((error, req, res, next) => {
    console.error("SERVER ERROR:", error);

    res.status(error.status || 500).json({
        success: false,
        message: error.message || "Internal server error"
    });
});

// =====================================
// DATABASE + SERVER START
// =====================================

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log("--------------------------------");
            console.log("       PULSEWORKS AI");
            console.log("--------------------------------");
            console.log(`Server: http://localhost:${PORT}`);
            console.log("MongoDB: Connected");
            console.log("Helmet: Enabled");
            console.log("CORS: Enabled");
            console.log("Express JSON: Enabled");
            console.log("Rate Limiter: Enabled");
            console.log("Authentication: Enabled");
            console.log("Task API: Enabled");
            console.log("Upload API: Enabled");
            console.log("--------------------------------");
        });

    } catch (error) {
        console.error("SERVER STARTUP FAILED:", error.message);
        process.exit(1);
    }
};

startServer();