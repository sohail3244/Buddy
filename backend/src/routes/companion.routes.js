
import { Router } from "express";

import {
  createCompanionProfile,
  getMyCompanionProfile,
  updateCompanionProfile,
  submitCompanionProfile,
  getAllCompanionProfiles,
  getCompanionProfileById,
  updateCompanionProfileStatus,
  getPublicCompanions,
  getPublicCompanionById,
  getPublicCompanionFiltersList,
} from "../controllers/companion.controller.js";

import { uploadCompanionImages } from "../controllers/image.controller.js";
import upload from "../middleware/upload.middleware.js";

import {
  createCompanionSchema,
  updateCompanionSchema,
  adminCompanionQuerySchema,
  updateCompanionStatusSchema,
  publicCompanionQuerySchema,
  publicCompanionIdSchema,
} from "../validations/companion.validation.js";

import authMiddleware, {
  optionalAuthMiddleware,
} from "../middleware/auth.middleware.js";

import {
  validate,
  validateQuery,
  validateParams,
} from "../middleware/validate.middleware.js";

const router = Router();

// ============================================
// AUTHORIZATION MIDDLEWARE
// ============================================

const superAdminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== "SUPER_ADMIN") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Super Admin only.",
    });
  }

  next();
};

const customerOnly = (req, res, next) => {
  if (!req.user || req.user.role !== "CUSTOMER") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Customer only.",
    });
  }

  next();
};

// ============================================
// PUBLIC COMPANION ROUTES
// ============================================

// Get companion filters
router.get(
  "/filters",
  getPublicCompanionFiltersList
);

// Get all approved companions
router.get(
  "/",
  optionalAuthMiddleware,
  validateQuery(publicCompanionQuerySchema),
  getPublicCompanions
);

// ============================================
// CUSTOMER COMPANION ROUTES
// ============================================

// Upload companion images to ImageKit
router.post(
  "/upload-images",
  authMiddleware,
  customerOnly,
  upload.array("images", 6),
  uploadCompanionImages
);

// Create companion profile
router.post(
  "/profile",
  authMiddleware,
  customerOnly,
  validate(createCompanionSchema),
  createCompanionProfile
);

// Get my companion profile
router.get(
  "/my-profile",
  authMiddleware,
  customerOnly,
  getMyCompanionProfile
);

// Update companion profile
router.put(
  "/my-profile",
  authMiddleware,
  customerOnly,
  validate(updateCompanionSchema),
  updateCompanionProfile
);

// Submit companion profile for admin approval
router.post(
  "/submit",
  authMiddleware,
  customerOnly,
  submitCompanionProfile
);

// ============================================
// ADMIN COMPANION ROUTES
// ============================================

// Get all companion profiles
router.get(
  "/admin/all",
  authMiddleware,
  superAdminOnly,
  validateQuery(adminCompanionQuerySchema),
  getAllCompanionProfiles
);

// Get companion profile by ID
router.get(
  "/admin/:id",
  authMiddleware,
  superAdminOnly,
  validateParams(publicCompanionIdSchema),
  getCompanionProfileById
);

// Update companion profile status
router.patch(
  "/admin/:id/status",
  authMiddleware,
  superAdminOnly,
  validateParams(publicCompanionIdSchema),
  validate(updateCompanionStatusSchema),
  updateCompanionProfileStatus
);

// ============================================
// PUBLIC COMPANION DETAIL ROUTE
// ============================================

// Get approved companion details by ID
router.get(
  "/:id",
  optionalAuthMiddleware,
  validateParams(publicCompanionIdSchema),
  getPublicCompanionById
);

export default router;
