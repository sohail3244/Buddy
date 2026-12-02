
import * as AvailabilityService from "../services/availability.service.js";

const handleError = (res, error) => {
  console.error("Availability API Error:", error);

  return res.status(error.statusCode || 500).json({
    success: false,
    message: error.statusCode
      ? error.message
      : "Internal server error",
  });
};

// POST /availability
export const createAvailability = async (req, res) => {
  try {
    const availabilities = await AvailabilityService.createAvailability(
      req.user.id,
      req.body
    );

    return res.status(201).json({
      success: true,
      message: "Availability created successfully",
      data: { availabilities },
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /availability/my-schedule
export const getMyAvailability = async (req, res) => {
  try {
    const result = await AvailabilityService.getMyAvailability(
      req.user.id
    );

    return res.status(200).json({
      success: true,
      message: "Availability fetched successfully",
      data: result,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// PUT /availability
export const updateAvailability = async (req, res) => {
  try {
    const availabilities = await AvailabilityService.updateAvailability(
      req.user.id,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Availability updated successfully",
      data: { availabilities },
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// POST /availability/block-date
export const blockDate = async (req, res) => {
  try {
    const blockedDate = await AvailabilityService.blockDate(
      req.user.id,
      req.body
    );

    return res.status(201).json({
      success: true,
      message: "Date blocked successfully",
      data: { blockedDate },
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// DELETE /availability/block-date/:id
export const removeBlockedDate = async (req, res) => {
  try {
    const blockedDate = await AvailabilityService.removeBlockedDate(
      req.user.id,
      req.validatedParams.id
    );

    return res.status(200).json({
      success: true,
      message: "Blocked date removed successfully",
      data: { blockedDate },
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /availability/companion/:id
export const getPublicAvailableSlots = async (req, res) => {
  try {
    const result = await AvailabilityService.getPublicAvailableSlots(
      req.validatedParams.id,
      req.validatedQuery
    );

    return res.status(200).json({
      success: true,
      message: "Available slots fetched successfully",
      data: result,
    });
  } catch (error) {
    return handleError(res, error);
  }
};
