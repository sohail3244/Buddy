
import * as RegistrationPaymentService from "../services/registration-payment.service.js";

const handleError = (res, error) => {
  console.error("Registration Payment API Error:", error);

  return res.status(error.statusCode || 500).json({
    success: false,
    message: error.statusCode
      ? error.message
      : "Internal server error",
  });
};

// POST /registration-payments/create-order
export const createRegistrationOrder = async (req, res) => {
  try {
    const result =
      await RegistrationPaymentService.createRegistrationOrder(
        req.body
      );

    return res.status(201).json({
      success: true,
      message: "Registration payment order created successfully",
      data: result,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// POST /registration-payments/verify
export const verifyRegistrationPayment = async (req, res) => {
  try {
    const result =
      await RegistrationPaymentService.verifyRegistrationPayment(
        req.body
      );

    return res.status(200).json({
      success: true,
      message: result.message,
      data: result,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /registration-payments
export const getAllRegistrationPayments = async (req, res) => {
  try {
    const result =
      await RegistrationPaymentService.getAllRegistrationPayments(
        req.query
      );

    return res.status(200).json({
      success: true,
      message: "Registration payments fetched successfully",
      data: result.payments,
      pagination: result.pagination,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /registration-payments/:id
export const getRegistrationPaymentById = async (req, res) => {
  try {
    const result =
      await RegistrationPaymentService.getRegistrationPaymentById(
        req.params.id
      );

    return res.status(200).json({
      success: true,
      message: "Registration payment fetched successfully",
      data: result,
    });
  } catch (error) {
    return handleError(res, error);
  }
};