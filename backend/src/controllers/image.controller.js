import imagekit from "../config/imagekit.js";

export const uploadCompanionImages = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please select at least one image",
      });
    }

    const uploadedImages = await Promise.all(
      req.files.map(async (file) => {
        const result = await imagekit.upload({
          file: file.buffer,
          fileName: `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_")}`,
          folder: "/buddy/companions",
          useUniqueFileName: true,
        });

        return {
          url: result.url,
          fileId: result.fileId,
          name: result.name,
        };
      })
    );

    return res.status(200).json({
      success: true,
      message: "Images uploaded successfully",
      data: {
        images: uploadedImages,
      },
    });
  } catch (error) {
    next(error);
  }
};