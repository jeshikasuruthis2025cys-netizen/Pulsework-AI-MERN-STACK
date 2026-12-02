import mongoose from "mongoose";

const fileSchema = new mongoose.Schema(
    {
        fileName: {
            type: String,
            required: true,
            trim: true
        },

        fileUrl: {
            type: String,
            required: true
        },

        publicId: {
            type: String,
            required: true,
            unique: true
        },

        fileType: {
            type: String,
            enum: ["image", "file"],
            default: "file"
        },

        format: {
            type: String,
            default: ""
        },

        folder: {
            type: String,
            default: "General",
            trim: true
        },

        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

// Index for faster user file searches
fileSchema.index({ uploadedBy: 1, createdAt: -1 });
fileSchema.index({ uploadedBy: 1, folder: 1 });

const File = mongoose.model("File", fileSchema);

export default File;