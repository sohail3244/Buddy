
import { z } from "zod";

const timeSchema = z.string().regex(
  /^([01]\d|2[0-3]):[0-5]\d$/,
  "Time must be in HH:mm format"
);

const availabilityItemSchema = z.object({
  dayOfWeek: z.enum([
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
    "SUNDAY",
  ]),
  startTime: timeSchema,
  endTime: timeSchema,
  isActive: z.boolean().default(true),
}).refine(
  (data) => data.startTime < data.endTime,
  {
    message: "End time must be later than start time",
    path: ["endTime"],
  }
);

const validateScheduleOverlaps = (items, ctx) => {
  const grouped = {};

  items.forEach((item, index) => {
    if (!item.isActive) return;

    if (!grouped[item.dayOfWeek]) {
      grouped[item.dayOfWeek] = [];
    }

    grouped[item.dayOfWeek].push({
      start: item.startTime,
      end: item.endTime,
      index,
    });
  });

  Object.values(grouped).forEach((slots) => {
    slots.sort((a, b) => a.start.localeCompare(b.start));

    for (let i = 1; i < slots.length; i++) {
      if (slots[i].start < slots[i - 1].end) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [slots[i].index, "startTime"],
          message: "Availability time ranges cannot overlap",
        });
      }
    }
  });
};

export const createAvailabilitySchema = z.object({
  availabilities: z
    .array(availabilityItemSchema)
    .min(1, "At least one availability slot is required")
    .max(21, "Maximum 21 weekly availability slots allowed"),

  timezone: z.string().trim().min(1).max(100).default("Asia/Kolkata"),
}).superRefine((data, ctx) => {
  validateScheduleOverlaps(data.availabilities, ctx);
});

export const updateAvailabilitySchema = createAvailabilitySchema;

export const blockDateSchema = z.object({
  blockedDate: z.string().regex(
    /^\d{4}-\d{2}-\d{2}$/,
    "Date must be in YYYY-MM-DD format"
  ),

  reason: z.string().trim().max(500).optional().nullable(),
});

export const publicAvailabilityQuerySchema = z.object({
  date: z.string().regex(
    /^\d{4}-\d{2}-\d{2}$/,
    "Date must be in YYYY-MM-DD format"
  ),

  slotDuration: z.coerce
    .number()
    .int()
    .min(30)
    .max(720)
    .default(60),
});
