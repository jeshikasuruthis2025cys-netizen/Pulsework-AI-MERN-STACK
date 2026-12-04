import cloudinary from "cloudinary";

// =====================================
// CLOUDINARY CONFIGURATION
// =====================================

const cloudinaryV2 = cloudinary.v2;

cloudinaryV2.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

// =====================================
// CLOUDINARY UPLOAD FUNCTION
// =====================================

const uploadToCloudinary = (file) => {

    return new Promise((resolve, reject) => {

        const extension = file.originalname
            .split(".")
            .pop()
            .toLowerCase();

        const isImage = file.mimetype.startsWith("image/");

        const resourceType = isImage
            ? "image"
            : "raw";

        const publicId = `${Date.now()}-${Math.random()
            .toString(36)
            .substring(2, 10)}`;

        const stream = cloudinaryV2.uploader.upload_stream(

            {
                folder: "pulseworks/attachments",

                resource_type: resourceType,

                public_id: publicId,

                tags: ["pulseworks", "task-attachment"],

                context: {
                    original_filename: file.originalname
                }
            },

            (error, result) => {

                if (error) {
                    return reject(error);
                }

                resolve({

                    originalName: file.originalname,

                    fileName: result.public_id,

                    fileUrl: result.secure_url,

                    publicId: result.public_id,

                    resourceType: result.resource_type,

                    format: result.format || extension,

                    size: result.bytes,

                    mimeType: file.mimetype

                });

            }

        );

        stream.end(file.buffer);

    });

};

// =====================================
// UPLOAD FILES CONTROLLER
// =====================================

export const uploadFiles = async (req, res) => {

    try {

        // Collect files from all supported field names

        const files = [

            ...(req.files?.file || []),

            ...(req.files?.files || []),

            ...(req.files?.["files[]"] || [])

        ];

        if (!files.length) {

            return res.status(400).json({

                success: false,

                message: "Please select at least one file."

            });

        }

        // Check Cloudinary configuration

        if (
            !process.env.CLOUDINARY_CLOUD_NAME ||
            !process.env.CLOUDINARY_API_KEY ||
            !process.env.CLOUDINARY_API_SECRET
        ) {

            return res.status(500).json({

                success: false,

                message: "Cloudinary configuration is missing."

            });

        }

        // Upload all files

        const uploadedFiles = await Promise.all(

            files.map(file => uploadToCloudinary(file))

        );

        return res.status(200).json({

            success: true,

            message: "Files uploaded successfully.",

            files: uploadedFiles,

            // Compatibility with existing single-file frontend

            file: uploadedFiles[0]

        });

    } catch (error) {

        console.error("FILE UPLOAD ERROR:", error);

        return res.status(500).json({

            success: false,

            message: "File upload failed.",

            error: error.message

        });

    }

};