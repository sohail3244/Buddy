
import { z } from "zod";

export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse({
    body: req.body,
    params: req.params,
    query: req.query,
  });

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  req.body = result.data.body;

  next();
};

export const createRegistrationOrderSchema = z.object({
  body: z.object({
    pendingRegistrationId: z.string().uuid(
      "Invalid registration ID"
    ),
  }),
});

export const verifyRegistrationPaymentSchema = z.object({
  body: z.object({
    pendingRegistrationId: z.string().uuid(
      "Invalid registration ID"
    ),

    razorpay_order_id: z.string().min(1),

    razorpay_payment_id: z.string().min(1),

    razorpay_signature: z.string().regex(
      /^[a-f0-9]{64}$/i,
      "Invalid Razorpay signature"
    ),
  }),
});

export const getAllRegistrationPaymentsSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(10),
    status: z.enum(["PENDING", "PAID", "FAILED"]).optional(),
  }),
});

export const getRegistrationPaymentByIdSchema = z.object({
  params: z.object({
    id: z.string().min(1, "Payment ID is required"),
  }),
});