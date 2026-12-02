
import { Router } from "express";

import authMiddleware from "../middleware/auth.middleware.js";

import {
  validate,
  validateQuery,
  validateParams,
} from "../middleware/validate.middleware.js";

import {
  createAvailability,
  getMyAvailability,
  updateAvailability,
  blockDate,
  removeBlockedDate,
  getPublicAvailableSlots,
} from "../controllers/availability.controller.js";

import {
  createAvailabilitySchema,
  updateAvailabilitySchema,
  blockDateSchema,
  publicAvailabilityQuerySchema,
} from "../validations/availability.validation.js";

import { z } from "zod";

const router = Router();

// ============================================
// CUSTOMER / COMPANION OWNER AUTHORIZATION
// ============================================

const customerOnly = (req, res, next) => {
  if (!req.user || req.user.role !== "CUSTOMER") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Customer only.",
    });
  }

  next();
};

const blockedDateIdSchema = z.object({
  id: z.string().uuid("Invalid blocked date ID"),
});

const companionIdSchema = z.object({
  id: z.string().uuid("Invalid companion profile ID"),
});

// ============================================
// PUBLIC AVAILABILITY ROUTE
// No authentication required
// ============================================

// GET /availability/companion/:id?date=2026-12-10&slotDuration=60
router.get(
  "/companion/:id",
  validateParams(companionIdSchema),
  validateQuery(publicAvailabilityQuerySchema),
  getPublicAvailableSlots
);

// ============================================
// COMPANION OWNER ROUTES
// Authentication required
// ============================================

// POST /availability
router.post(
  "/",
  authMiddleware,
  customerOnly,
  validate(createAvailabilitySchema),
  createAvailability
);

// GET /availability/my-schedule
router.get(
  "/my-schedule",
  authMiddleware,
  customerOnly,
  getMyAvailability
);

// PUT /availability
router.put(
  "/",
  authMiddleware,
  customerOnly,
  validate(updateAvailabilitySchema),
  updateAvailability
);

// POST /availability/block-date
router.post(
  "/block-date",
  authMiddleware,
  customerOnly,
  validate(blockDateSchema),
  blockDate
);

// DELETE /availability/block-date/:id
router.delete(
  "/block-date/:id",
  authMiddleware,
  customerOnly,
  validateParams(blockedDateIdSchema),
  removeBlockedDate
);

export default router;
