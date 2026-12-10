import * as BookingService from "../services/booking.service.js";

const handleError = (res, error) => {
  console.error("Booking API Error:", error);
  console.error("Error Message:", error.message);
  console.error("Error Code:", error.code);
  console.error("Error Meta:", error.meta);
  console.error("Error Stack:", error.stack);

  const isDevelopment =
    process.env.NODE_ENV === "development";

  return res.status(error.statusCode || 500).json({
    success: false,

    message: error.statusCode
      ? error.message
      : isDevelopment
        ? error.message
        : "Internal server error",

    ...(isDevelopment && {
      code: error.code || null,
      meta: error.meta || null,
    }),
  });
};

// ============================================
// CREATE BOOKING
// POST /bookings
// ============================================

export const createBooking = async (req, res) => {
  try {
    const booking = await BookingService.createBooking(
      req.user.id,
      req.body
    );

    return res.status(201).json({
      success: true,
      message: "Booking request created successfully",
      data: { booking },
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// ============================================
// GET MY BOOKINGS
// GET /bookings/my-bookings
// ============================================

export const getMyBookings = async (req, res) => {
  try {
    const result = await BookingService.getMyBookings(
      req.user.id,
      req.validatedQuery
    );

    return res.status(200).json({
      success: true,
      message: "Your bookings fetched successfully",
      data: result.bookings,
      pagination: result.pagination,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// ============================================
// GET BOOKING BY ID
// GET /bookings/:id
// ============================================

export const getBookingById = async (req, res) => {
  try {
    const booking = await BookingService.getBookingById(
      req.validatedParams.id,
      req.user
    );

    return res.status(200).json({
      success: true,
      message: "Booking fetched successfully",
      data: { booking },
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// ============================================
// CANCEL BOOKING
// PATCH /bookings/:id/cancel
// ============================================

export const cancelBooking = async (req, res) => {
  try {
    const booking = await BookingService.cancelBooking(
      req.validatedParams.id,
      req.user.id,
      req.body.cancellationReason
    );

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: { booking },
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// ============================================
// ACCEPT / REJECT BOOKING
// PATCH /bookings/:id/respond
// ============================================

export const respondToBooking = async (req, res) => {
  try {
    const booking = await BookingService.respondToBooking(
      req.validatedParams.id,
      req.user.id,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: `Booking ${booking.status.toLowerCase()} successfully`,
      data: { booking },
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// ============================================
// START MEETUP (NEW)
// PATCH /bookings/:id/start-meetup
// ============================================

export const startMeetup = async (req, res) => {
  try {
    const booking = await BookingService.startMeetup(
      req.validatedParams.id,
      req.user.id,
      req.body.meetupCode
    );

    return res.status(200).json({
      success: true,
      message: "Meetup started successfully",
      data: { booking },
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// ============================================
// ADMIN GET ALL BOOKINGS
// GET /bookings/admin/all
// ============================================

export const getAllBookings = async (req, res) => {
  try {
    const result = await BookingService.getAllBookings(
      req.validatedQuery
    );

    return res.status(200).json({
      success: true,
      message: "All bookings fetched successfully",
      data: result.bookings,
      pagination: result.pagination,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// ============================================
// ADMIN UPDATE BOOKING STATUS
// PATCH /bookings/admin/:id/status
// ============================================

export const updateAdminBookingStatus = async (req, res) => {
  try {
    const booking =
      await BookingService.updateAdminBookingStatus(
        req.validatedParams.id,
        req.body
      );

    return res.status(200).json({
      success: true,
      message: "Booking status updated successfully",
      data: { booking },
    });
  } catch (error) {
    return handleError(res, error);
  }
};