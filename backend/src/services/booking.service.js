import { prisma } from "../config/db.js";


const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const bookingInclude = {
  companionProfile: {
    select: {
      id: true,
      userId: true,
      user: {
        select: {
          id: true,
          name: true,
          profilePhoto: true,
          city: true,
          state: true,
        },
      },
    },
  },

  customer: {
    select: {
      id: true,
      name: true,
      profilePhoto: true,
    },
  },
};

const calculateTotalAmount = (hourlyRate, durationMinutes) => {
  const rate = Number(hourlyRate);

  return Number(((rate * durationMinutes) / 60).toFixed(2));
};

const checkBookingConflict = async (
  companionProfileId,
  startsAt,
  durationMinutes,
  excludeBookingId = null
) => {
  const requestedStart = new Date(startsAt);
  const requestedEnd = new Date(
    requestedStart.getTime() + durationMinutes * 60 * 1000
  );

  const existingBookings = await prisma.booking.findMany({
    where: {
      companionProfileId,
      status: {
        in: ["PENDING", "ACCEPTED"],
      },
      startsAt: {
        lt: requestedEnd,
      },
      ...(excludeBookingId && {
        id: {
          not: excludeBookingId,
        },
      }),
    },
    select: {
      id: true,
      startsAt: true,
      durationMinutes: true,
    },
  });

  const hasConflict = existingBookings.some((booking) => {
    const existingStart = new Date(booking.startsAt);

    const existingEnd = new Date(
      existingStart.getTime() + booking.durationMinutes * 60 * 1000
    );

    return requestedStart < existingEnd && requestedEnd > existingStart;
  });

  return hasConflict;
};

// ============================================
// CREATE BOOKING
// ============================================

export const createBooking = async (customerId, data) => {
  const { latitude, longitude } = data;

  const hasLocation =
    latitude != null || longitude != null;

  if (
    hasLocation &&
    (
      typeof latitude !== "number" ||
      typeof longitude !== "number" ||
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    )
  ) {
    throw createError("Invalid geo location", 400);
  }
  const companionProfile = await prisma.companionProfile.findFirst({
    where: {
      id: data.companionProfileId,
      status: "APPROVED",
    },
    select: {
      id: true,
      userId: true,
      hourlyRate: true,
      status: true,
    },
  });

  if (!companionProfile) {
    throw createError("Approved companion profile not found", 404);
  }

  if (companionProfile.userId === customerId) {
    throw createError("You cannot book your own companion profile", 400);
  }

  const startsAt = new Date(data.startsAt);

  if (Number.isNaN(startsAt.getTime()) || startsAt <= new Date()) {
    throw createError("Booking date and time must be in the future", 400);
  }

  const hasConflict = await checkBookingConflict(
    companionProfile.id,
    startsAt,
    data.durationMinutes
  );

  if (hasConflict) {
    throw createError(
      "This companion already has a booking during the selected time",
      409
    );
  }

  const hourlyRate = Number(companionProfile.hourlyRate);

  const totalAmount = calculateTotalAmount(
    hourlyRate,
    data.durationMinutes
  );

  const booking = await prisma.booking.create({
    data: {
      customerId,
      companionProfileId: companionProfile.id,

      startsAt,
      durationMinutes: data.durationMinutes,

      hourlyRate,
      totalAmount,
      currency: "INR",

      meetingLocation: data.meetingLocation,
      customerNote: data.customerNote || null,

      // Geo Location
      latitude: data.latitude ?? null,
      longitude: data.longitude ?? null,

      status: "PENDING",
    },
    include: bookingInclude,
  });

  return booking;
};

// ============================================
// CUSTOMER BOOKINGS
// ============================================


export const getMyBookings = async (userId, filters) => {
  const {
    page,
    limit,
    status,
    sortBy,
    sortOrder,
  } = filters;

  const where = {
    OR: [
      // Bookings created by this customer
      {
        customerId: userId,
      },

      // Booking requests received by this companion owner
      {
        companionProfile: {
          is: {
            userId,
          },
        },
      },
    ],

    ...(status && { status }),
  };

  const skip = (page - 1) * limit;

  const [bookings, total] = await prisma.$transaction([
    prisma.booking.findMany({
      where,
      skip,
      take: limit,
      orderBy: {
        [sortBy]: sortOrder,
      },
      include: bookingInclude,
    }),

    prisma.booking.count({
      where,
    }),
  ]);

  return {
    bookings,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPreviousPage: page > 1,
    },
  };
};


// ============================================
// GET BOOKING BY ID
// ============================================

export const getBookingById = async (bookingId, user) => {
  const booking = await prisma.booking.findUnique({
    where: {
      id: bookingId,
    },
    include: bookingInclude,
  });

  if (!booking) {
    throw createError("Booking not found", 404);
  }

  const isAdmin = user.role === "SUPER_ADMIN";
  const isCustomer = booking.customerId === user.id;
  const isCompanionOwner =
    booking.companionProfile.userId === user.id;

  if (!isAdmin && !isCustomer && !isCompanionOwner) {
    throw createError("You are not authorized to view this booking", 403);
  }

  return booking;
};

// ============================================
// CUSTOMER CANCEL BOOKING
// ============================================

export const cancelBooking = async (
  bookingId,
  customerId,
  cancellationReason
) => {
  const booking = await prisma.booking.findUnique({
    where: {
      id: bookingId,
    },
  });

  if (!booking) {
    throw createError("Booking not found", 404);
  }

  if (booking.customerId !== customerId) {
    throw createError("You cannot cancel this booking", 403);
  }

  if (!["PENDING", "ACCEPTED"].includes(booking.status)) {
    throw createError("This booking cannot be cancelled", 400);
  }

  const updatedBooking = await prisma.booking.updateMany({
    where: {
      id: bookingId,
      status: booking.status,
    },
    data: {
      status: "CANCELLED",
      cancellationReason,
      cancelledAt: new Date(),
    },
  });

  if (updatedBooking.count === 0) {
    throw createError("Booking status changed. Please try again", 409);
  }

  return prisma.booking.findUnique({
    where: { id: bookingId },
    include: bookingInclude,
  });
};

// ============================================
// COMPANION ACCEPT / REJECT BOOKING
// ============================================

export const respondToBooking = async (
  bookingId,
  companionOwnerId,
  data
) => {
  const booking = await prisma.booking.findUnique({
    where: {
      id: bookingId,
    },
    include: bookingInclude,
  });

  if (!booking) {
    throw createError("Booking not found", 404);
  }

  if (booking.companionProfile.userId !== companionOwnerId) {
    throw createError("You cannot respond to this booking", 403);
  }

  if (booking.status !== "PENDING") {
    throw createError("Only pending bookings can be accepted or rejected", 400);
  }

  if (data.status === "ACCEPTED") {
    const hasConflict = await checkBookingConflict(
      booking.companionProfileId,
      booking.startsAt,
      booking.durationMinutes,
      booking.id
    );

    if (hasConflict) {
      throw createError(
        "This time slot is no longer available",
        409
      );
    }
  }

  const updatedBooking = await prisma.booking.updateMany({
    where: {
      id: bookingId,
      status: "PENDING",
    },
    data: {
      status: data.status,
      rejectionReason:
        data.status === "REJECTED"
          ? data.rejectionReason
          : null,
      respondedAt: new Date(),
    },
  });

  if (updatedBooking.count === 0) {
    throw createError("Booking status changed. Please try again", 409);
  }

  return prisma.booking.findUnique({
    where: { id: bookingId },
    include: bookingInclude,
  });
};

// ============================================
// ADMIN GET ALL BOOKINGS
// ============================================

export const getAllBookings = async (filters) => {
  const {
    page,
    limit,
    status,
    search,
    sortBy,
    sortOrder,
  } = filters;

  const where = {
    ...(status && { status }),

    ...(search && {
      OR: [
        {
          customer: {
            name: {
              contains: search,
            },
          },
        },
        {
          companionProfile: {
            user: {
              name: {
                contains: search,
              },
            },
          },
        },
      ],
    }),
  };

  const skip = (page - 1) * limit;

  const [bookings, total] = await prisma.$transaction([
    prisma.booking.findMany({
      where,
      skip,
      take: limit,
      orderBy: {
        [sortBy]: sortOrder,
      },
      include: {
        ...bookingInclude,
        customer: {
          select: {
            id: true,
            name: true,
            profilePhoto: true,
            email: true,
            phone: true,
          },
        },
      },
    }),

    prisma.booking.count({ where }),
  ]);

  return {
    bookings,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPreviousPage: page > 1,
    },
  };
};

// ============================================
// ADMIN COMPLETE BOOKING
// ============================================

export const updateAdminBookingStatus = async (bookingId, data) => {
  const booking = await prisma.booking.findUnique({
    where: {
      id: bookingId,
    },
  });

  if (!booking) {
    throw createError("Booking not found", 404);
  }

  if (booking.status !== "ACCEPTED") {
    throw createError("Only accepted bookings can be completed", 400);
  }

  const updatedBooking = await prisma.booking.updateMany({
    where: {
      id: bookingId,
      status: "ACCEPTED",
    },
    data: {
      status: data.status,
      completedAt: new Date(),
    },
  });

  if (updatedBooking.count === 0) {
    throw createError("Booking status changed. Please try again", 409);
  }

  return prisma.booking.findUnique({
    where: { id: bookingId },
    include: bookingInclude,
  });
};
