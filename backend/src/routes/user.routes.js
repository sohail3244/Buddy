
import { Router } from "express";

import {
  register,
  verifyRegistrationOtp,
  resendRegistrationOtp,
  getMyProfile,
  updateMyProfile,
} from "../controllers/user.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";

import {
  validate,
  registerSchema,
  verifyRegistrationOtpSchema,
  resendRegistrationOtpSchema,
  updateProfileSchema,
} from "../validations/user.validation.js";

const router = Router();

// Public routes
router.post(
  "/register",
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