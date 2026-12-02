import express from "express";
import helmet from "helmet";
import cors from "cors";

// 1. HELMET MIDDLEWARE
export const helmetMiddleware = helmet();

// 2. CORS MIDDLEWARE
export const corsMiddleware = cors({
    origin: [
        "http://localhost:5173",
        "http://localhost:5174"
    ],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
});

// 3. EXPRESS JSON MIDDLEWARE
export const jsonMiddleware = express.json();

// 4. EXPRESS URL ENCODED MIDDLEWARE
export const urlEncodedMiddleware = express.urlencoded({
    extended: true
});