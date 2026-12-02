import express from "express";

import {
    uploadFile,
    getFiles,
    createFolder,
    getFolders,
    deleteFile,
    deleteFolder
} from "../controllers/UploadController.js";

import upload from "../middleware/uploadMiddleware.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authMiddleware);

router.post("/", upload.single("file"), uploadFile);

router.get("/", getFiles);

router.delete("/:id", deleteFile);

router.post("/folders", createFolder);

router.get("/folders", getFolders);

router.delete("/folders/:id", deleteFolder);

export default router;