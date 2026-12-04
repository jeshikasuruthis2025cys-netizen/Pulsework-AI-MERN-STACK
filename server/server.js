import "dotenv/config";

import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";

import connectDB from "./config/db.js";

import authRoutes from "./routes/AuthRoutes.js";
import taskRoutes from "./routes/TaskRoutes.js";
import uploadRoutes from "./routes/UploadRoutes.js";
import aiChatRoutes from "./routes/AIChatRoutes.js";

// =====================================
// INITIALIZE EXPRESS
// =====================================

const app = express();

const PORT = process.env.PORT || 5000;

// =====================================
// SECURITY MIDDLEWARE
// =====================================

app.use(
    helmet({
        crossOriginResourcePolicy: {
            policy: "cross-origin"
        }
    })
);

// =====================================
// CORS CONFIGURATION
// =====================================

const allowedOrigins = [
    "http://localhost:5173",
    "http://localhost:5174"
];

app.use(
    cors({
        origin: function (origin, callback) {

            // Allow requests without an origin
            // such as Postman or server-to-server requests.
            if (!origin) {
                return callback(null, true);
            }

            if (allowedOrigins.includes(origin)) {
                return callback(null, true);
            }

            return callback(
                new Error("Not allowed by CORS")
            );
        },

        credentials: true,

        methods: [
            "GET",
            "POST",
            "PUT",
            "PATCH",
            "DELETE",
            "OPTIONS"
        ],

        allowedHeaders: [
            "Content-Type",
            "Authorization"
        ]
    })
);

// =====================================
// BODY PARSING
// =====================================

app.use(
    express.json({
        limit: "10mb"
    })
);

app.use(
    express.urlencoded({
        extended: true,
        limit: "10mb"
    })
);

app.use(cookieParser());

// =====================================
// API RATE LIMITER
// =====================================

const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,

    max: 200,

    standardHeaders: true,

    legacyHeaders: false,

    message: {
        success: false,
        message: "Too many requests. Please try again later."
    }
});

app.use("/api", apiLimiter);

// =====================================
// ROOT ROUTE
// =====================================

app.get("/", (req, res) => {

    res.status(200).json({
        success: true,
        message: "Welcome to PulseWorks AI Backend",
        version: "1.0.0"
    });

});

// =====================================
// HEALTH CHECK
// =====================================

app.get("/api/health", (req, res) => {

    res.status(200).json({
        success: true,
        message: "PulseWorks AI server is running",
        database:
            "Check MongoDB connection in server terminal",
        timestamp: new Date().toISOString()
    });

});

// =====================================
// AUTHENTICATION ROUTES
// =====================================

app.use(
    "/api/auth",
    authRoutes
);

// =====================================
// TASK AND FILE ROUTES
// =====================================

app.use(
    "/api/tasks",
    taskRoutes
);

app.use(
    "/api/upload",
    uploadRoutes
);

// =====================================
// GEMINI AI CHATBOT ROUTES
// =====================================

app.use(
    "/api/ai",
    aiChatRoutes
);

// =====================================
// 404 HANDLER
// =====================================

app.use((req, res) => {

    res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`
    });

});

// =====================================
// GLOBAL ERROR HANDLER
// =====================================

app.use((err, req, res, next) => {

    console.error("Server Error:", err.message);

    if (res.headersSent) {
        return next(err);
    }

    const statusCode = err.status || 500;

    res.status(statusCode).json({
        success: false,

        message:
            process.env.NODE_ENV === "production"
                ? "Internal server error"
                : err.message
    });

});

// =====================================
// DATABASE + SERVER START
// =====================================

const startServer = async () => {

    try {

        // Connect MongoDB first
        await connectDB();

        // Start Express server
        app.listen(PORT, () => {

            console.log("----------------------------------");
            console.log("PulseWorks AI Server Started");
            console.log("----------------------------------");

            console.log(
                `Server: http://localhost:${PORT}`
            );

            console.log(
                `API: http://localhost:${PORT}/api`
            );

            console.log(
                `Health: http://localhost:${PORT}/api/health`
            );

            console.log(
                `AI Chat: http://localhost:${PORT}/api/ai/chat`
            );

            console.log("----------------------------------");

        });

    } catch (error) {

        console.error(
            "Failed to start PulseWorks AI:",
            error.message
        );

        process.exit(1);

    }

};

startServer();