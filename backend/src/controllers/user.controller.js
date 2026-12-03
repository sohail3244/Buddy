
import * as UserService from "../services/user.service.js";
import imagekit from "../config/imagekit.js";

const handleError = (res, error) => {
  console.error("User API Error:", error);

  return res.status(error.statusCode || 500).json({
    success: false,
    message: error.statusCode
      ? error.message
      : "Internal server error",
  });
};

// Upload a single image to ImageKit
const uploadUserImage = async (file, folder) => {
  if (!file) return null;

  const result = await imagekit.upload({
    file: file.buffer,
    fileName: `${Date.now()}-${file.originalname.replace(
      /[^a-zA-Z0-9._-]/g,
      "_"
    )}`,
    folder,
    useUniqueFileName: true,
  });

  return {
    url: result.url,
    fileId: result.fileId,
    name: result.name,
  };
};

// POST /users/register
export const register = async (req, res) => {
  try {
    const profilePhotoFile = req.files?.profilePhoto?.[0] || null;
    const galleryPhotoFiles = req.files?.galleryPhotos || [];
    const verificationSelfieFile =
      req.files?.verificationSelfie?.[0] || null;

    // Upload profile photo
    const profilePhoto = await uploadUserImage(
      profilePhotoFile,
      "/buddy/customers"
    );

    // Upload gallery photos
    const galleryResults = await Promise.all(
      galleryPhotoFiles.map((file) =>
        uploadUserImage(file, "/buddy/customers/gallery")
      )
    );

    // Upload verification selfie
    const verificationSelfie = await uploadUserImage(
      verificationSelfieFile,
      "/buddy/customers/verification"
    );

    const result = await UserService.registerCustomer({
      ...req.body,

      profilePhoto: profilePhoto?.url || null,

      galleryPhotos: galleryResults.map((image) => image.url),

      verificationSelfieKey: verificationSelfie?.fileId || null,
    });

    return res.status(200).json({
      success: true,
      message: "OTP sent successfully. Please verify your email",
      data: result,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// POST /users/verify-registration-otp
export const verifyRegistrationOtp = async (req, res) => {
  try {
    const customer = await UserService.verifyRegistrationOtp(req.body);

    return res.status(201).json({
      success: true,
      message: "Customer registered successfully",
      data: {
        user: customer,
      },
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// POST /users/resend-registration-otp
export const resendRegistrationOtp = async (req, res) => {
  try {
    const result = await UserService.resendRegistrationOtp(req.body);

    return res.status(200).json({
      success: true,
      message: "A new OTP has been sent to your email",
      data: result,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /users/me
export const getMyProfile = async (req, res) => {
  try {
    const user = await UserService.getMyProfile(req.user.id);

    return res.status(200).json({
      success: true,
      message: "Profile fetched successfully",
      data: {
        user,
      },
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// PUT /users/me
export const updateMyProfile = async (req, res) => {
  try {
    const user = await UserService.updateMyProfile(
      req.user.id,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: {
        user,
      },
    });
  } catch (error) {
    return handleError(res, error);
  }
};
