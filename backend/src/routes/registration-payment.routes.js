
import { Router } from "express";

import {
  createRegistrationOrder,
  verifyRegistrationPayment,
  getAllRegistrationPayments,
  getRegistrationPaymentById,
} from "../controllers/registration-payment.controller.js";

import {
  validate,
  createRegistrationOrderSchema,
  verifyRegistrationPaymentSchema,
  getAllRegistrationPaymentsSchema,
  getRegistrationPaymentByIdSchema,
} from "../validations/registration-payment.validation.js";

// Import your existing authentication and SUPER_ADMIN middleware here.

const router = Router();

// Create Razorpay registration order
router.post(
  "/create-order",
  validate(createRegistrationOrderSchema),
  createRegistrationOrder
);

// Verify Razorpay registration payment
router.post(
  "/verify",
  validate(verifyRegistrationPaymentSchema),
  verifyRegistrationPayment
);

// Get all registration payments
router.get(
  "/",
  // authenticate,
  // authorizeSuperAdmin,
  validate(getAllRegistrationPaymentsSchema),
  getAllRegistrationPayments
);

// Get registration payment by ID
router.get(
  "/:id",
  // authenticate,
  // authorizeSuperAdmin,
  validate(getRegistrationPaymentByIdSchema),
  getRegistrationPaymentById
);

export default router;
