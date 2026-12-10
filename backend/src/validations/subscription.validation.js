import { z } from "zod";
import { couponCodeSchema } from "./coupon.validation.js";

// ============================================
// PURCHASE SUBSCRIPTION
// ============================================

export const purchaseSubscriptionSchema = z
  .object({
    planId: z.string().uuid("Invalid plan ID"),

    couponCode: couponCodeSchema.optional(),
  })
  .strict();

// ============================================
// VERIFY SUBSCRIPTION PAYMENT
// ============================================

export const verifySubscriptionPaymentSchema = z
  .object({
    subscriptionId: z
      .string()
      .uuid("Invalid subscription ID"),

    razorpayOrderId: z
      .string()
      .trim()
      .min(1, "Razorpay order ID is required")
      .max(100)
      .regex(/^order_[a-zA-Z0-9]+$/, "Invalid Razorpay order ID"),

    razorpayPaymentId: z
      .string()
      .trim()
      .min(1, "Razorpay payment ID is required")
      .max(100)
      .regex(/^pay_[a-zA-Z0-9]+$/, "Invalid Razorpay payment ID"),

    razorpaySignature: z
      .string()
      .trim()
      .regex(
        /^[a-fA-F0-9]{64}$/,
        "Invalid Razorpay signature"
      ),
  })
  .strict();

// ============================================
// SUBSCRIPTION ID VALIDATION
// ============================================

export const subscriptionIdSchema = z.object({
  id: z.string().uuid("Invalid subscription ID"),
});

// ============================================
// SUBSCRIPTION HISTORY QUERY
// ============================================

export const subscriptionQuerySchema = z.object({
  page: z.coerce
    .number()
    .int()
    .min(1)
    .default(1),

  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(50)
    .default(10),

  status: z
    .enum([
      "PENDING",
      "ACTIVE",
      "EXPIRED",
      "CANCELLED",
    ])
    .optional(),

  sortBy: z
    .enum([
      "createdAt",
      "startsAt",
      "expiresAt",
      "price",
    ])
    .default("createdAt"),

  sortOrder: z
    .enum(["asc", "desc"])
    .default("desc"),
});

// ============================================
// ADMIN SUBSCRIPTION QUERY
// ============================================

export const adminSubscriptionQuerySchema =
  subscriptionQuerySchema.extend({
    search: z
      .string()
      .trim()
      .max(100)
      .default(""),

    userId: z
      .string()
      .uuid("Invalid user ID")
      .optional(),

    planId: z
      .string()
      .uuid("Invalid plan ID")
      .optional(),
  });

// ============================================
// CANCEL SUBSCRIPTION
// ============================================

export const cancelSubscriptionSchema = z
  .object({
    subscriptionId: z
      .string()
      .uuid("Invalid subscription ID"),
  })
  .strict();