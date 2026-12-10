
import * as SubscriptionService from "../services/subscription.service.js";

// ============================================
// ERROR HANDLER
// ============================================

const handleError = (res, error) => {
  const statusCode =
    Number.isInteger(error.statusCode) &&
    error.statusCode >= 400 &&
    error.statusCode <= 599
      ? error.statusCode
      : 500;

  if (statusCode >= 500) {
    console.error("Subscription Controller Error:", error);
  }

  return res.status(statusCode).json({
    success: false,
    message:
      statusCode === 500
        ? "Internal server error"
        : statusCode >= 500 && !error.statusCode
          ? "Service temporarily unavailable"
          : error.message,
  });
};

// ============================================
// PURCHASE SUBSCRIPTION — CUSTOMER
// ============================================

export const purchaseSubscription = async (req, res) => {
  try {
    const userId = req.user.id;

    // Coupon code is optional
    const { planId, couponCode } = req.body;

    const result =
      await SubscriptionService.purchaseSubscription(
        userId,
        planId,
        couponCode
      );

    return res.status(200).json({
      success: true,

      message: "Subscription payment order is ready",

      data: {
        subscription: result.subscription,

        // Original price, discount and final price
        pricing: result.pricing,

        // Applied coupon details
        coupon: result.coupon ?? null,

        // Razorpay payment details
        payment: result.payment,
      },
    });

  } catch (error) {
    return handleError(res, error);
  }
};

// ============================================
// VERIFY SUBSCRIPTION PAYMENT — CUSTOMER
// ============================================

export const verifySubscriptionPayment = async (
  req,
  res
) => {
  try {
    const userId = req.user.id;

    const subscription =
      await SubscriptionService.verifySubscriptionPayment(
        userId,
        req.body
      );

    return res.status(200).json({
      success: true,

      message: subscription.isActive
        ? "Payment verified and subscription is active"
        : "Payment already verified",

      data: {
        subscription,
      },
    });

  } catch (error) {
    return handleError(res, error);
  }
};

// ============================================
// GET MY ACTIVE SUBSCRIPTION — CUSTOMER
// ============================================

export const getMySubscription = async (req, res) => {
  try {
    const userId = req.user.id;

    const subscription =
      await SubscriptionService.getMySubscription(
        userId
      );

    return res.status(200).json({
      success: true,

      message: subscription
        ? "Active subscription fetched successfully"
        : "No active subscription found",

      data: {
        hasActiveSubscription:
          subscription?.isActive === true,

        subscription,
      },
    });

  } catch (error) {
    return handleError(res, error);
  }
};

// ============================================
// GET MY SUBSCRIPTION HISTORY — CUSTOMER
// ============================================

export const getMySubscriptionHistory = async (
  req,
  res
) => {
  try {
    const userId = req.user.id;

    const query = req.validatedQuery;

    const result =
      await SubscriptionService.getMySubscriptionHistory(
        userId,
        query
      );

    return res.status(200).json({
      success: true,

      message: "Subscription history fetched successfully",

      data: {
        subscriptions: result.subscriptions,
        pagination: result.pagination,
      },
    });

  } catch (error) {
    return handleError(res, error);
  }
};

// ============================================
// CHECK BOOKING PERMISSION — CUSTOMER
// ============================================

export const checkBookingPermission = async (
  req,
  res
) => {
  try {
    const userId = req.user.id;

    const result =
      await SubscriptionService.checkSubscriptionBookingPermission(
        userId
      );

    return res.status(200).json({
      success: true,

      message: result.allowed
        ? "Subscription booking eligibility confirmed"
        : result.reason,

      data: {
        allowed: result.allowed,
        reason: result.reason,
        subscription: result.subscription,
      },
    });

  } catch (error) {
    return handleError(res, error);
  }
};

// ============================================
// GET ALL SUBSCRIPTIONS — ADMIN
// ============================================

export const getAllSubscriptions = async (
  req,
  res
) => {
  try {
    const query = req.validatedQuery;

    const result =
      await SubscriptionService.getAllSubscriptions(
        query
      );

    return res.status(200).json({
      success: true,

      message: "Subscriptions fetched successfully",

      data: {
        subscriptions: result.subscriptions,
        pagination: result.pagination,
      },
    });

  } catch (error) {
    return handleError(res, error);
  }
};

// ============================================
// GET SUBSCRIPTION BY ID — ADMIN
// ============================================

export const getAdminSubscriptionById = async (
  req,
  res
) => {
  try {
    const subscriptionId = req.validatedParams.id;

    const subscription =
      await SubscriptionService.getAdminSubscriptionById(
        subscriptionId
      );

    return res.status(200).json({
      success: true,

      message: "Subscription details fetched successfully",

      data: {
        subscription,
      },
    });

  } catch (error) {
    return handleError(res, error);
  }
};

// ============================================
// CANCEL SUBSCRIPTION — ADMIN
// ============================================

export const cancelSubscription = async (
  req,
  res
) => {
  try {
    const subscriptionId = req.validatedParams.id;

    const subscription =
      await SubscriptionService.cancelSubscription(
        subscriptionId
      );

    return res.status(200).json({
      success: true,

      message: "Subscription cancelled successfully",

      data: {
        subscription,
      },
    });

  } catch (error) {
    return handleError(res, error);
  }
};
