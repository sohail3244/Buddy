import { prisma } from "../config/db.js";


const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const WEEK_DAYS = [
  "SUNDAY",
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
];

const getCompanionProfile = async (userId) => {
  const profile = await prisma.companionProfile.findUnique({
    where: { userId },
    select: {
      id: true,
      userId: true,
      status: true,
    },
  });

  if (!profile) {
    throw createError("Companion profile not found", 404);
  }

  return profile;
};

const validateTimezone = (timezone) => {
  try {
    new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
    }).format(new Date());

    return true;
  } catch {
    throw createError("Invalid timezone", 400);
  }
};

const getDateWeekDay = (date) => {
  const [year, month, day] = date.split("-").map(Number);

  return WEEK_DAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
};

const isValidCalendarDate = (date) => {
  const [year, month, day] = date.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));

  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
};

// Convert local date/time in a timezone to a UTC Date.
// Iterative offset calculation also handles ordinary daylight-saving changes.
const localDateTimeToUTC = (date, time, timezone) => {
  const [year, month, day] = date.split("-").map(Number);
  const [hours, minutes] = time.split(":").map(Number);

  const target = Date.UTC(year, month - 1, day, hours, minutes);
  let result = target;

  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });

  for (let i = 0; i < 3; i++) {
    const parts = Object.fromEntries(
      formatter.formatToParts(new Date(result)).map((part) => [
        part.type,
        part.value,
      ])
    );

    const represented = Date.UTC(
      Number(parts.year),
      Number(parts.month) - 1,
      Number(parts.day),
      Number(parts.hour),
      Number(parts.minute)
    );

    result += target - represented;
  }

  const finalDate = new Date(result);
  const finalParts = Object.fromEntries(
    formatter.formatToParts(finalDate).map((part) => [
      part.type,
      part.value,
    ])
  );

  if (
    Number(finalParts.year) !== year ||
    Number(finalParts.month) !== month ||
    Number(finalParts.day) !== day ||
    Number(finalParts.hour) !== hours ||
    Number(finalParts.minute) !== minutes
  ) {
    throw createError(
      "This local time is invalid because of a timezone transition",
      400
    );
  }

  return finalDate;
};

// ============================================
// CREATE WEEKLY AVAILABILITY
// ============================================

export const createAvailability = async (userId, data) => {
  const profile = await getCompanionProfile(userId);

  validateTimezone(data.timezone);

  const existing = await prisma.companionAvailability.findFirst({
    where: {
      companionProfileId: profile.id,
    },
  });

  if (existing) {
    throw createError(
      "Availability already exists. Use update availability instead",
      409
    );
  }

  return prisma.$transaction(async (tx) => {
    return Promise.all(
      data.availabilities.map((item) =>
        tx.companionAvailability.create({
          data: {
            companionProfileId: profile.id,
            dayOfWeek: item.dayOfWeek,
            startTime: item.startTime,
            endTime: item.endTime,
            isActive: item.isActive,
            timezone: data.timezone,
          },
        })
      )
    );
  });
};

// ============================================
// GET MY WEEKLY AVAILABILITY
// ============================================

export const getMyAvailability = async (userId) => {
  const profile = await getCompanionProfile(userId);

  const [availabilities, blockedDates] = await Promise.all([
    prisma.companionAvailability.findMany({
      where: {
        companionProfileId: profile.id,
      },
      orderBy: [
        { dayOfWeek: "asc" },
        { startTime: "asc" },
      ],
    }),

    prisma.companionBlockedDate.findMany({
      where: {
        companionProfileId: profile.id,
        blockedDate: {
          gte: new Date(new Date().toISOString().slice(0, 10)),
        },
      },
      orderBy: {
        blockedDate: "asc",
      },
    }),
  ]);

  return {
    availabilities,
    blockedDates,
  };
};

// ============================================
// UPDATE WEEKLY AVAILABILITY
// Replaces the existing weekly schedule
// ============================================

export const updateAvailability = async (userId, data) => {
  const profile = await getCompanionProfile(userId);

  validateTimezone(data.timezone);

  return prisma.$transaction(async (tx) => {
    await tx.companionAvailability.deleteMany({
      where: {
        companionProfileId: profile.id,
      },
    });

    return Promise.all(
      data.availabilities.map((item) =>
        tx.companionAvailability.create({
          data: {
            companionProfileId: profile.id,
            dayOfWeek: item.dayOfWeek,
            startTime: item.startTime,
            endTime: item.endTime,
            isActive: item.isActive,
            timezone: data.timezone,
          },
        })
      )
    );
  });
};

// ============================================
// BLOCK A DATE
// ============================================

export const blockDate = async (userId, data) => {
  const profile = await getCompanionProfile(userId);

  if (!isValidCalendarDate(data.blockedDate)) {
    throw createError("Invalid calendar date", 400);
  }

  const blockedDate = new Date(`${data.blockedDate}T00:00:00.000Z`);

  const today = new Date(
    `${new Date().toISOString().slice(0, 10)}T00:00:00.000Z`
  );

  if (blockedDate < today) {
    throw createError("Past dates cannot be blocked", 400);
  }

  const existing = await prisma.companionBlockedDate.findUnique({
    where: {
      companionProfileId_blockedDate: {
        companionProfileId: profile.id,
        blockedDate,
      },
    },
  });

  if (existing) {
    throw createError("This date is already blocked", 409);
  }

  return prisma.companionBlockedDate.create({
    data: {
      companionProfileId: profile.id,
      blockedDate,
      reason: data.reason || null,
    },
  });
};

// ============================================
// REMOVE BLOCKED DATE
// ============================================

export const removeBlockedDate = async (userId, blockedDateId) => {
  const profile = await getCompanionProfile(userId);

  const blockedDate = await prisma.companionBlockedDate.findFirst({
    where: {
      id: blockedDateId,
      companionProfileId: profile.id,
    },
  });

  if (!blockedDate) {
    throw createError("Blocked date not found", 404);
  }

  return prisma.companionBlockedDate.delete({
    where: {
      id: blockedDateId,
    },
  });
};

// ============================================
// GET PUBLIC AVAILABLE SLOTS
// ============================================

export const getPublicAvailableSlots = async (
  companionProfileId,
  filters
) => {
  const { date, slotDuration } = filters;

  if (!isValidCalendarDate(date)) {
    throw createError("Invalid calendar date", 400);
  }

  const profile = await prisma.companionProfile.findFirst({
    where: {
      id: companionProfileId,
      status: "APPROVED",
    },
    select: {
      id: true,
    },
  });

  if (!profile) {
    throw createError("Approved companion profile not found", 404);
  }

  const [availabilities, blockedDate] = await Promise.all([
    prisma.companionAvailability.findMany({
      where: {
        companionProfileId,
        dayOfWeek: getDateWeekDay(date),
        isActive: true,
      },
      orderBy: {
        startTime: "asc",
      },
    }),

    prisma.companionBlockedDate.findUnique({
      where: {
        companionProfileId_blockedDate: {
          companionProfileId,
          blockedDate: new Date(`${date}T00:00:00.000Z`),
        },
      },
    }),
  ]);

  if (blockedDate) {
    return {
      date,
      timezone: availabilities[0]?.timezone || "Asia/Kolkata",
      slots: [],
      message: "Companion is unavailable on this date",
    };
  }

  if (!availabilities.length) {
    return {
      date,
      timezone: "Asia/Kolkata",
      slots: [],
      message: "No availability configured for this day",
    };
  }

  const timezone = availabilities[0].timezone;

  const dayStart = localDateTimeToUTC(date, "00:00", timezone);
  const nextDate = new Date(
    Date.UTC(
      Number(date.slice(0, 4)),
      Number(date.slice(5, 7)) - 1,
      Number(date.slice(8, 10)) + 1
    )
  ).toISOString().slice(0, 10);

  const dayEnd = localDateTimeToUTC(nextDate, "00:00", timezone);

  const bookings = await prisma.booking.findMany({
    where: {
      companionProfileId,
      status: {
        in: ["PENDING", "ACCEPTED"],
      },
      startsAt: {
        lt: dayEnd,
      },
    },
    select: {
      startsAt: true,
      durationMinutes: true,
    },
  });

  const now = new Date();
  const slots = [];

  for (const availability of availabilities) {
    const [startHour, startMinute] = availability.startTime
      .split(":")
      .map(Number);

    const [endHour, endMinute] = availability.endTime
      .split(":")
      .map(Number);

    const startMinutes = startHour * 60 + startMinute;
    const endMinutes = endHour * 60 + endMinute;

    for (
      let minutes = startMinutes;
      minutes + slotDuration <= endMinutes;
      minutes += 30
    ) {
      const slotStartTime = `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

      const slotEndMinutes = minutes + slotDuration;

      const slotEndTime = `${String(Math.floor(slotEndMinutes / 60)).padStart(2, "0")}:${String(slotEndMinutes % 60).padStart(2, "0")}`;

      const startsAt = localDateTimeToUTC(
        date,
        slotStartTime,
        timezone
      );

      const endsAt = localDateTimeToUTC(
        date,
        slotEndTime,
        timezone
      );

      if (startsAt <= now) {
        continue;
      }

      const hasConflict = bookings.some((booking) => {
        const bookingStart = new Date(booking.startsAt);

        const bookingEnd = new Date(
          bookingStart.getTime() +
          booking.durationMinutes * 60 * 1000
        );

        return startsAt < bookingEnd && endsAt > bookingStart;
      });

      if (!hasConflict) {
        slots.push({
          startTime: slotStartTime,
          endTime: slotEndTime,
          startsAt: startsAt.toISOString(),
          endsAt: endsAt.toISOString(),
          available: true,
        });
      }
    }
  }

  return {
    date,
    timezone,
    slotDuration,
    slots,
  };
};
