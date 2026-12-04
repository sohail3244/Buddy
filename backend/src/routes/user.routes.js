
import { Router } from "express";

import {
  register,
  verifyRegistrationOtp,
  resendRegistrationOtp,
  getMyProfile,
  updateMyProfile,
  getPendingVerifications,
  getVerificationDetails,
  updateVerificationStatus,
  getAdminCustomers,
  updateCustomerAccountStatus,
  getAdminCustomerDetails,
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

const superAdminOnly = (req, res, next) => {
  if (req.user?.role !== "SUPER_ADMIN") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Super Admin only",
    });
  }

  next();
};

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

// Super Admin identity verification routes
router.get(
  "/verifications",
  authMiddleware,
  superAdminOnly,
  getPendingVerifications
);

router.get(
  "/:id/verification",
  authMiddleware,
  superAdminOnly,
  getVerificationDetails
);

router.patch(
  "/:id/verification",
  authMiddleware,
  superAdminOnly,
  updateVerificationStatus
);

router.get(
  "/admin/customers",
  authMiddleware,
  superAdminOnly,
  getAdminCustomers
);

router.patch(
  "/admin/customers/:id/status",
  authMiddleware,
  superAdminOnly,
  updateCustomerAccountStatus
);

router.get(
  "/admin/customers/:id",
  authMiddleware,
  superAdminOnly,
  getAdminCustomerDetails
);

export default router;
