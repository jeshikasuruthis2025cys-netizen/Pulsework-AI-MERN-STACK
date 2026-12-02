import cloudinary from "../config/cloudinary.js";
import File from "../models/File.js";
import Folder from "../models/Folder.js";

/* =====================================
   PULSEWORKS AI - UPLOAD CONTROLLER
===================================== */

/* CLOUDINARY UPLOAD FUNCTION */

const uploadToCloudinary = (file) => {

    return new Promise((resolve, reject) => {

        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: "pulseworks",
                resource_type: "auto",
                use_filename: true,
                unique_filename: true
            },

            (error, result) => {

                if (error) {
                    reject(error);
                } else {
                    resolve(result);
                }

            }
        );

        uploadStream.end(file.buffer);

    });

};


/* =====================================
   1. UPLOAD FILE
===================================== */

export const uploadFile = async (req, res) => {

    let uploadedPublicId = null;

    try {

        if (!req.file) {

            return res.status(400).json({
                success: false,
                message: "Please select a file."
            });

        }

        const userId = req.user.id || req.user._id;

        // Upload to Cloudinary
        const result = await uploadToCloudinary(req.file);

        uploadedPublicId = result.public_id;

        // Save file information in MongoDB
        const savedFile = await File.create({

            fileName: req.file.originalname,

            fileUrl: result.secure_url,

            publicId: result.public_id,

            fileType: req.file.mimetype.startsWith("image/")
                ? "image"
                : "file",

            format: result.format || "",

            folder: "General",

            uploadedBy: userId

        });

        return res.status(201).json({

            success: true,

            message: "File uploaded successfully!",

            file: savedFile

        });

    } catch (error) {

        console.error("UPLOAD ERROR:", error);

        // Clean up Cloudinary asset if MongoDB saving fails
        if (uploadedPublicId) {

            try {
                await cloudinary.uploader.destroy(
                    uploadedPublicId,
                    { resource_type: "image" }
                );
            } catch (cleanupError) {
                console.error("CLOUDINARY CLEANUP ERROR:", cleanupError);
            }

        }

        return res.status(500).json({

            success: false,

            message: "File upload failed."

        });

    }

};


/* =====================================
   2. GET USER FILES
===================================== */

export const getFiles = async (req, res) => {

    try {

        const userId = req.user.id || req.user._id;

        const files = await File.find({
            uploadedBy: userId
        }).sort({ createdAt: -1 });

        return res.status(200).json({

            success: true,

            count: files.length,

            files

        });

    } catch (error) {

        console.error("GET FILES ERROR:", error);

        return res.status(500).json({

            success: false,

            message: "Unable to retrieve files."

        });

    }

};


/* =====================================
   3. CREATE FOLDER
===================================== */

export const createFolder = async (req, res) => {

    try {

        const { folderName, description } = req.body;

        if (!folderName || !folderName.trim()) {

            return res.status(400).json({

                success: false,

                message: "Folder name is required."

            });

        }

        const userId = req.user.id || req.user._id;

        const folder = await Folder.create({

            folderName: folderName.trim(),

            description: description || "",

            createdBy: userId

        });

        return res.status(201).json({

            success: true,

            message: "Folder created successfully!",

            folder

        });

    } catch (error) {

        console.error("CREATE FOLDER ERROR:", error);

        if (error.code === 11000) {

            return res.status(409).json({

                success: false,

                message: "This folder already exists."

            });

        }

        return res.status(500).json({

            success: false,

            message: "Unable to create folder."

        });

    }

};


/* =====================================
   4. GET FOLDERS
===================================== */

export const getFolders = async (req, res) => {

    try {

        const userId = req.user.id || req.user._id;

        const folders = await Folder.find({

            createdBy: userId

        }).sort({ createdAt: -1 });

        return res.status(200).json({

            success: true,

            count: folders.length,

            folders

        });

    } catch (error) {

        console.error("GET FOLDERS ERROR:", error);

        return res.status(500).json({

            success: false,

            message: "Unable to retrieve folders."

        });

    }

};


/* =====================================
   5. DELETE FILE
===================================== */

export const deleteFile = async (req, res) => {

    try {

        const userId = req.user.id || req.user._id;

        const file = await File.findOne({

            _id: req.params.id,

            uploadedBy: userId

        });

        if (!file) {

            return res.status(404).json({

                success: false,

                message: "File not found."

            });

        }

        // Delete MongoDB record
        await File.deleteOne({ _id: file._id });

        return res.status(200).json({

            success: true,

            message: "File record deleted successfully."

        });

    } catch (error) {

        console.error("DELETE FILE ERROR:", error);

        return res.status(500).json({

            success: false,

            message: "Unable to delete file."

        });

    }

};


/* =====================================
   6. DELETE FOLDER
===================================== */

export const deleteFolder = async (req, res) => {

    try {

        const userId = req.user.id || req.user._id;

        const folder = await Folder.findOneAndDelete({

            _id: req.params.id,

            createdBy: userId

        });

        if (!folder) {

            return res.status(404).json({

                success: false,

                message: "Folder not found."

            });

        }

        return res.status(200).json({

            success: true,

            message: "Folder deleted successfully."

        });

    } catch (error) {

        console.error("DELETE FOLDER ERROR:", error);

        return res.status(500).json({

            success: false,

            message: "Unable to delete folder."

        });

    }

};