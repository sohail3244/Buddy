
import { Router } from "express";

import {
  register,
  verifyRegistrationOtp,
  resendRegistrationOtp,
  getMyProfile,
  updateMyProfile,
} from "../controllers/user.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";
import upload from "../middleware/upload.middleware.js";

import {
  validate,
  registerSchema,
  verifyRegistrationOtpSchema,
  resendRegistrationOtpSchema,
  updateProfileSchema,
} from "../validations/user.validation.js";

const router = Router();

// Registration media upload configuration
const registrationMediaUpload = upload.fields([
  {
    name: "profilePhoto",
    maxCount: 1,
  },
  {
    name: "galleryPhotos",
    maxCount: 5,
  },
  {
    name: "verificationSelfie",
    maxCount: 1,
  },
]);

// Public routes
router.post(
  "/register",
  registrationMediaUpload,
  validate(registerSchema),
  register
);

router.post(
  "/verify-registration-otp",
  validate(verifyRegistrationOtpSchema),
  verifyRegistrationOtp
);

router.post(
  "/resend-registration-otp",
  validate(resendRegistrationOtpSchema),
  resendRegistrationOtp
);

// Protected routes
router.get(
  "/me",
  authMiddleware,
  getMyProfile
);

router.put(
  "/me",
  authMiddleware,
  validate(updateProfileSchema),
  updateMyProfile
);

export default router;
