import { z } from "zod";

export const createBookingSchema = z.object({
  companionProfileId: z
    .string()
    .uuid("Invalid companion profile ID"),

  startsAt: z.string().datetime({
    offset: true,
    message: "A valid booking date and time is required",
  }),

  durationMinutes: z.coerce
    .number()
    .int()
    .min(30, "Minimum booking duration is 30 minutes")
    .max(720, "Maximum booking duration is 12 hours")
    .refine((value) => value % 30 === 0, {
      message: "Duration must be in 30-minute increments",
    }),

  meetingLocation: z
    .string()
    .trim()
    .min(5, "Meeting location must be at least 5 characters")
    .max(500),

  customerNote: z
    .string()
    .trim()
    .max(2000)
    .optional()
    .nullable(),

  latitude: z
    .number()
    .min(-90)
    .max(90)
    .nullable()
    .optional(),

  longitude: z
    .number()
    .min(-180)
    .max(180)
    .nullable()
    .optional(),
});

// ============================================
// CANCEL BOOKING
// ============================================

export const cancelBookingSchema = z.object({
  cancellationReason: z
    .string()
    .trim()
    .min(3, "Cancellation reason must be at least 3 characters")
    .max(1000),
});

// ============================================
// ACCEPT / REJECT BOOKING
// ============================================

export const respondBookingSchema = z
  .object({
    status: z.enum(["ACCEPTED", "REJECTED"]),

    rejectionReason: z
      .string()
      .trim()
      .max(1000)
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.status === "REJECTED" &&
      !data.rejectionReason?.trim()
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["rejectionReason"],
        message: "Rejection reason is required",
      });
    }
  });

// ============================================
// START MEETUP (NEW)
// ============================================

export const startMeetupSchema = z.object({
  meetupCode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter a valid 6-digit meetup code"),
});

// ============================================
// ADMIN BOOKING STATUS
// ============================================

export const adminBookingStatusSchema = z.object({
  status: z.literal("COMPLETED"),
});

// ============================================
// BOOKING QUERY FILTERS
// ============================================

export const bookingQuerySchema = z.object({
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
      "ACCEPTED",
      "REJECTED",
      "CANCELLED",
      "COMPLETED",
      "MEETUP_STARTED",
      "MEETUP_COMPLETED",
    ])
    .optional(),

  search: z
    .string()
    .trim()
    .optional()
    .default(""),

  sortBy: z
    .enum(["createdAt", "startsAt", "totalAmount"])
    .default("createdAt"),

  sortOrder: z
    .enum(["asc", "desc"])
    .default("desc"),
});

// ============================================
// BOOKING ID VALIDATION
// ============================================

export const bookingIdSchema = z.object({
  id: z.string().uuid("Invalid booking ID"),
});