import { Router } from "express";

import authMiddleware from "../middleware/auth.middleware.js";

import {
  validate,
  validateQuery,
  validateParams,
} from "../middleware/validate.middleware.js";

import {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
  respondToBooking,
  startMeetup,
  getAllBookings,
  updateAdminBookingStatus,
} from "../controllers/booking.controller.js";

import {
  createBookingSchema,
  cancelBookingSchema,
  respondBookingSchema,
  startMeetupSchema,
  adminBookingStatusSchema,
  bookingQuerySchema,
  bookingIdSchema,
} from "../validations/booking.validation.js";

const router = Router();

// ============================================
// AUTHORIZATION MIDDLEWARE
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

const superAdminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== "SUPER_ADMIN") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Super Admin only.",
    });
  }

  next();
};

// ============================================
// CUSTOMER BOOKING ROUTES
// ============================================

// POST /bookings

router.post(
  "/",
  authMiddleware,
  customerOnly,
  validate(createBookingSchema),
  createBooking
);

// GET /bookings/my-bookings

router.get(
  "/my-bookings",
  authMiddleware,
  customerOnly,
  validateQuery(bookingQuerySchema),
  getMyBookings
);

// PATCH /bookings/:id/cancel

router.patch(
  "/:id/cancel",
  authMiddleware,
  customerOnly,
  validateParams(bookingIdSchema),
  validate(cancelBookingSchema),
  cancelBooking
);

// ============================================
// COMPANION OWNER ROUTES
// ============================================

// PATCH /bookings/:id/respond

router.patch(
  "/:id/respond",
  authMiddleware,
  customerOnly,
  validateParams(bookingIdSchema),
  validate(respondBookingSchema),
  respondToBooking
);

// ============================================
// START MEETUP ROUTE (NEW)
// ============================================

// PATCH /bookings/:id/start-meetup

router.patch(
  "/:id/start-meetup",
  authMiddleware,
  customerOnly,
  validateParams(bookingIdSchema),
  validate(startMeetupSchema),
  startMeetup
);

// ============================================
// ADMIN BOOKING ROUTES
// ============================================

// GET /bookings/admin/all

router.get(
  "/admin/all",
  authMiddleware,
  superAdminOnly,
  validateQuery(bookingQuerySchema),
  getAllBookings
);

// PATCH /bookings/admin/:id/status

router.patch(
  "/admin/:id/status",
  authMiddleware,
  superAdminOnly,
  validateParams(bookingIdSchema),
  validate(adminBookingStatusSchema),
  updateAdminBookingStatus
);

// ============================================
// GET BOOKING DETAILS
// Keep this route at the end
// ============================================

// GET /bookings/:id

router.get(
  "/:id",
  authMiddleware,
  validateParams(bookingIdSchema),
  getBookingById
);

export default router;