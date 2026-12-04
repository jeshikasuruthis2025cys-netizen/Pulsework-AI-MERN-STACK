import express from "express";
import multer from "multer";

import {
    uploadFiles
} from "../controllers/UploadController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// =====================================
// MULTER CONFIGURATION
// =====================================

const storage = multer.memoryStorage();

const allowedExtensions = [
    ".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg",
    ".pdf",
    ".doc", ".docx",
    ".xls", ".xlsx",
    ".ppt", ".pptx",
    ".txt", ".csv",
    ".zip", ".rar",
    ".json", ".xml"
];

const fileFilter = (req, file, callback) => {

    const fileName = file.originalname.toLowerCase();

    const extension = fileName.substring(
        fileName.lastIndexOf(".")
    );

    if (allowedExtensions.includes(extension)) {
        callback(null, true);
    } else {
        callback(
            new Error("This file type is not supported."),
            false
        );
    }
};

// =====================================
// MULTER UPLOAD
// =====================================

const upload = multer({

    storage,

    limits: {
        fileSize: 100 * 1024 * 1024,
        files: 20
    },

    fileFilter

});

// Supports:
// file       - existing Dashboard.jsx
// files      - multiple uploads
// files[]    - multiple uploads

const uploadMiddleware = upload.fields([
    { name: "file", maxCount: 20 },
    { name: "files", maxCount: 20 },
    { name: "files[]", maxCount: 20 }
]);

// =====================================
// UPLOAD ROUTE
// =====================================

router.post(
    "/",
    authMiddleware,
    (req, res, next) => {

        uploadMiddleware(req, res, (error) => {

            if (error) {

                return res.status(400).json({
                    success: false,
                    message: error.message
                });

            }

            next();

        });

    },
    uploadFiles
);

export default router;