import { Router } from "express";

import authMiddleware from "../middleware/auth.middleware.js";

import {
  validate,
  validateParams,
  validateQuery,
} from "../middleware/validate.middleware.js";

import {
  purchaseSubscriptionSchema,
  verifySubscriptionPaymentSchema,
  subscriptionIdSchema,
  subscriptionQuerySchema,
  adminSubscriptionQuerySchema,
} from "../validations/subscription.validation.js";

import {
  purchaseSubscription,
  verifySubscriptionPayment,
  getMySubscription,
  getMySubscriptionHistory,
  checkBookingPermission,
  getAllSubscriptions,
  getAdminSubscriptionById,
  cancelSubscription,
} from "../controllers/subscription.controller.js";

const router = Router();

// ============================================
// CUSTOMER AUTHORIZATION
// ============================================

const customerOnly = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  if (req.user.role !== "CUSTOMER") {
    return res.status(403).json({
      success: false,
      message: "Only customers can access this resource",
    });
  }

  next();
};

// ============================================
// SUPER ADMIN AUTHORIZATION
// ============================================

const superAdminOnly = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  if (req.user.role !== "SUPER_ADMIN") {
    return res.status(403).json({
      success: false,
      message: "Only super admin can access this resource",
    });
  }

  next();
};

// ============================================
// CUSTOMER ROUTES
// ============================================

// Purchase subscription
router.post(
  "/purchase",
  authMiddleware,
  customerOnly,
  validate(purchaseSubscriptionSchema),
  purchaseSubscription
);

// Verify Razorpay payment
router.post(
  "/verify-payment",
  authMiddleware,
  customerOnly,
  validate(verifySubscriptionPaymentSchema),
  verifySubscriptionPayment
);

// Get current active subscription
router.get(
  "/my-plan",
  authMiddleware,
  customerOnly,
  getMySubscription
);

// Get subscription purchase history
router.get(
  "/history",
  authMiddleware,
  customerOnly,
  validateQuery(subscriptionQuerySchema),
  getMySubscriptionHistory
);

// Check subscription booking eligibility
router.get(
  "/check-booking",
  authMiddleware,
  customerOnly,
  checkBookingPermission
);

// ============================================
// SUPER ADMIN ROUTES
// ============================================

// Get all customer subscriptions
router.get(
  "/admin/all",
  authMiddleware,
  superAdminOnly,
  validateQuery(adminSubscriptionQuerySchema),
  getAllSubscriptions
);

// Get single subscription details
router.get(
  "/admin/:id",
  authMiddleware,
  superAdminOnly,
  validateParams(subscriptionIdSchema),
  getAdminSubscriptionById
);

// Cancel customer subscription
router.patch(
  "/admin/:id/cancel",
  authMiddleware,
  superAdminOnly,
  validateParams(subscriptionIdSchema),
  cancelSubscription
);

// ============================================
// EXPORT ROUTER
// ============================================

export default router;