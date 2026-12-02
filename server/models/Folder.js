import mongoose from "mongoose";

const folderSchema = new mongoose.Schema(
    {
        folderName: {
            type: String,
            required: true,
            trim: true,
            minlength: 1,
            maxlength: 100
        },

        description: {
            type: String,
            default: "",
            trim: true,
            maxlength: 500
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

// Prevent duplicate folder names for the same user
folderSchema.index(
    { folderName: 1, createdBy: 1 },
    { unique: true }
);

const Folder = mongoose.model("Folder", folderSchema);

export default Folder;