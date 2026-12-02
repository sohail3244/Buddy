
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

import {
  createCompanionSchema,
  updateCompanionSchema,
  adminCompanionQuerySchema,
  updateCompanionStatusSchema,
  publicCompanionQuerySchema,
  publicCompanionIdSchema,
} from "../validations/companion.validation.js";

import authMiddleware from "../middleware/auth.middleware.js";

import {
  validate,
  validateQuery,
  validateParams,
} from "../middleware/validate.middleware.js";

const router = Router();

// Super Admin authorization middleware
const superAdminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== "SUPER_ADMIN") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Super Admin only.",
    });
  }

  next();
};

// Customer authorization middleware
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
// No authentication required
// ============================================

// GET /companions/filters
router.get(
  "/filters",
  getPublicCompanionFiltersList
);

// GET /companions
router.get(
  "/",
  validateQuery(publicCompanionQuerySchema),
  getPublicCompanions
);

// ============================================
// CUSTOMER COMPANION ROUTES
// Authentication required
// ============================================

// POST /companions/profile
router.post(
  "/profile",
  authMiddleware,
  customerOnly,
  validate(createCompanionSchema),
  createCompanionProfile
);

// GET /companions/my-profile
router.get(
  "/my-profile",
  authMiddleware,
  customerOnly,
  getMyCompanionProfile
);

// PUT /companions/my-profile
router.put(
  "/my-profile",
  authMiddleware,
  customerOnly,
  validate(updateCompanionSchema),
  updateCompanionProfile
);

// POST /companions/submit
router.post(
  "/submit",
  authMiddleware,
  customerOnly,
  submitCompanionProfile
);

// ============================================
// ADMIN COMPANION ROUTES
// Super Admin only
// ============================================

// GET /companions/admin/all
router.get(
  "/admin/all",
  authMiddleware,
  superAdminOnly,
  validateQuery(adminCompanionQuerySchema),
  getAllCompanionProfiles
);

// GET /companions/admin/:id
router.get(
  "/admin/:id",
  authMiddleware,
  superAdminOnly,
  getCompanionProfileById
);

// PATCH /companions/admin/:id/status
router.patch(
  "/admin/:id/status",
  authMiddleware,
  superAdminOnly,
  validate(updateCompanionStatusSchema),
  updateCompanionProfileStatus
);

// ============================================
// PUBLIC COMPANION DETAIL ROUTE
// Keep this route at the end
// ============================================

// GET /companions/:id
router.get(
  "/:id",
  validateParams(publicCompanionIdSchema),
  getPublicCompanionById
);

export default router;
