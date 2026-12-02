
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock3,
  Plus,
  Trash2,
  Save,
  Ban,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertCircle,
  CalendarCheck,
  Globe,
  Loader2,
  ChevronDown,
  ChevronUp,
  Sparkles,
  ShieldCheck,
  Timer,
  X,
} from "lucide-react";

import {
  useMyAvailability,
  useCreateAvailability,
  useUpdateAvailability,
  useBlockDate,
  useRemoveBlockedDate,
  usePublicAvailableSlots,
} from "@/hooks/useAvailability";

const WEEK_DAYS = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
];

const DAY_LABELS = {
  MONDAY: "Monday",
  TUESDAY: "Tuesday",
  WEDNESDAY: "Wednesday",
  THURSDAY: "Thursday",
  FRIDAY: "Friday",
  SATURDAY: "Saturday",
  SUNDAY: "Sunday",
};

const DAY_SHORT = {
  MONDAY: "Mon",
  TUESDAY: "Tue",
  WEDNESDAY: "Wed",
  THURSDAY: "Thu",
  FRIDAY: "Fri",
  SATURDAY: "Sat",
  SUNDAY: "Sun",
};

const getToday = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const createEmptySlot = (dayOfWeek = "MONDAY") => ({
  dayOfWeek,
  startTime: "09:00",
  endTime: "17:00",
  isActive: true,
});

const getResponseData = (response) =>
  response?.data?.data ?? response?.data ?? response ?? {};

const formatDate = (date) => {
  if (!date) return "-";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (time) => {
  if (!time) return "-";

  const [hours, minutes] = time.split(":").map(Number);
  const date = new Date();

  date.setHours(hours, minutes, 0, 0);

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.message ||
  "Something went wrong. Please try again.";

function SectionTitle({ icon: Icon, title, subtitle, action }) {
  return (
    <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <Icon size={21} />
        </div>

        <div>
          <h2 className="text-base font-bold text-slate-900 sm:text-lg">
            {title}
          </h2>
          <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
            {subtitle}
          </p>
        </div>
      </div>

      {action}
    </div>
  );
}

function Notice({ type = "success", children, onClose }) {
  const error = type === "error";

  return (
    <div
      className={`flex items-start gap-3 rounded-2xl border p-4 ${
        error
          ? "border-red-100 bg-red-50 text-red-700"
          : "border-green-100 bg-green-50 text-green-700"
      }`}
    >
      {error ? (
        <AlertCircle size={19} className="mt-0.5 shrink-0" />
      ) : (
        <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
      )}

      <p className="flex-1 text-sm font-medium">{children}</p>

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 opacity-60 hover:opacity-100"
          aria-label="Dismiss message"
        >
          <X size={17} />
        </button>
      )}
    </div>
  );
}

function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-5 py-10 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm">
        <Icon size={23} />
      </div>

      <h3 className="mt-4 text-sm font-bold text-slate-800">{title}</h3>
      <p className="mx-auto mt-1 max-w-xs text-xs leading-5 text-slate-500">
        {description}
      </p>
    </div>
  );
}

export default function AvailabilityPage() {
  // API hooks
  const {
    data: scheduleResponse,
    isLoading,
    isError: scheduleError,
    error: scheduleErrorDetails,
    refetch,
  } = useMyAvailability();

  const createMutation = useCreateAvailability();
  const updateMutation = useUpdateAvailability();
  const blockMutation = useBlockDate();
  const removeBlockMutation = useRemoveBlockedDate();

  // Schedule state
  const [slots, setSlots] = useState([createEmptySlot()]);
  const [timezone, setTimezone] = useState("Asia/Kolkata");

  // Block date state
  const [blockedDate, setBlockedDate] = useState(getToday());
  const [blockReason, setBlockReason] = useState("");

  // Public slot checker state
  const [companionId, setCompanionId] = useState("");
  const [searchDate, setSearchDate] = useState(getToday());
  const [slotDuration, setSlotDuration] = useState("60");
  const [shouldSearchSlots, setShouldSearchSlots] = useState(false);
  const [showPublicChecker, setShowPublicChecker] = useState(false);

  // UI state
  const [message, setMessage] = useState(null);

  const scheduleData = useMemo(
    () => getResponseData(scheduleResponse),
    [scheduleResponse]
  );

  const availabilities = scheduleData?.availabilities || [];
  const blockedDates = scheduleData?.blockedDates || [];

  const hasExistingSchedule = availabilities.length > 0;

  const activeSlots = availabilities.filter((item) => item.isActive);

  const activeDays = new Set(
    activeSlots.map((item) => item.dayOfWeek)
  ).size;

  const {
    data: publicSlotsResponse,
    isLoading: publicSlotsLoading,
    isError: publicSlotsError,
    error: publicSlotsErrorDetails,
    refetch: refetchPublicSlots,
  } = usePublicAvailableSlots(
    companionId,
    {
      date: searchDate,
      slotDuration: Number(slotDuration),
    },
    {
      enabled: shouldSearchSlots && Boolean(companionId && searchDate),
    }
  );

  const publicSlotsData = getResponseData(publicSlotsResponse);
  const publicSlots = publicSlotsData?.slots || [];

  useEffect(() => {
    if (!scheduleResponse) return;

    const data = getResponseData(scheduleResponse);

    if (Array.isArray(data.availabilities) && data.availabilities.length) {
      setSlots(
        data.availabilities.map((item) => ({
          dayOfWeek: item.dayOfWeek,
          startTime: item.startTime,
          endTime: item.endTime,
          isActive: item.isActive,
        }))
      );

      setTimezone(data.availabilities[0]?.timezone || "Asia/Kolkata");
    } else {
      setSlots([createEmptySlot()]);
    }
  }, [scheduleResponse]);

  // Schedule handlers
  const handleSlotChange = (index, field, value) => {
    setSlots((previous) =>
      previous.map((slot, slotIndex) =>
        slotIndex === index
          ? { ...slot, [field]: value }
          : slot
      )
    );
  };

  const handleAddSlot = () => {
    if (slots.length >= 21) {
      setMessage({
        type: "error",
        text: "Maximum 21 weekly availability slots are allowed.",
      });
      return;
    }

    setSlots((previous) => [
      ...previous,
      createEmptySlot("MONDAY"),
    ]);
  };

  const handleRemoveSlot = (index) => {
    setSlots((previous) =>
      previous.filter((_, slotIndex) => slotIndex !== index)
    );
  };

  const handleSaveSchedule = async (event) => {
    event.preventDefault();
    setMessage(null);

    if (!slots.length) {
      setMessage({
        type: "error",
        text: "Please add at least one availability slot.",
      });
      return;
    }

    const invalidSlot = slots.find(
      (slot) => slot.startTime >= slot.endTime
    );

    if (invalidSlot) {
      setMessage({
        type: "error",
        text: `End time must be later than start time on ${DAY_LABELS[invalidSlot.dayOfWeek]}.`,
      });
      return;
    }

    const activeByDay = {};

    slots.forEach((slot, index) => {
      if (!slot.isActive) return;

      if (!activeByDay[slot.dayOfWeek]) {
        activeByDay[slot.dayOfWeek] = [];
      }

      activeByDay[slot.dayOfWeek].push({ ...slot, index });
    });

    for (const day of Object.keys(activeByDay)) {
      const daySlots = activeByDay[day].sort((a, b) =>
        a.startTime.localeCompare(b.startTime)
      );

      for (let index = 1; index < daySlots.length; index++) {
        if (daySlots[index].startTime < daySlots[index - 1].endTime) {
          setMessage({
            type: "error",
            text: `Overlapping time slots found on ${DAY_LABELS[day]}.`,
          });
          return;
        }
      }
    }

    const payload = {
      availabilities: slots,
      timezone,
    };

    try {
      if (hasExistingSchedule) {
        await updateMutation.mutateAsync(payload);

        setMessage({
          type: "success",
          text: "Your weekly schedule has been updated successfully.",
        });
      } else {
        await createMutation.mutateAsync(payload);

        setMessage({
          type: "success",
          text: "Your weekly schedule has been created successfully.",
        });
      }

      await refetch();
    } catch (error) {
      setMessage({
        type: "error",
        text: getErrorMessage(error),
      });
    }
  };

  // Block date handlers
  const handleBlockDate = async (event) => {
    event.preventDefault();
    setMessage(null);

    if (!blockedDate) {
      setMessage({
        type: "error",
        text: "Please select a date.",
      });
      return;
    }

    try {
      await blockMutation.mutateAsync({
        blockedDate,
        reason: blockReason.trim() || null,
      });

      setBlockedDate(getToday());
      setBlockReason("");

      setMessage({
        type: "success",
        text: "Date blocked successfully.",
      });

      await refetch();
    } catch (error) {
      setMessage({
        type: "error",
        text: getErrorMessage(error),
      });
    }
  };

  const handleRemoveBlockedDate = async (id) => {
    if (!window.confirm("Are you sure you want to unblock this date?")) {
      return;
    }

    setMessage(null);

    try {
      await removeBlockMutation.mutateAsync(id);

      setMessage({
        type: "success",
        text: "Blocked date removed successfully.",
      });

      await refetch();
    } catch (error) {
      setMessage({
        type: "error",
        text: getErrorMessage(error),
      });
    }
  };

  // Public slot checker
  const handleSearchSlots = async (event) => {
    event.preventDefault();
    setMessage(null);

    if (!companionId.trim() || !searchDate) {
      setMessage({
        type: "error",
        text: "Please enter a companion profile ID and select a date.",
      });
      return;
    }

    setShouldSearchSlots(true);
    await refetchPublicSlots();
  };

  const isSaving =
    createMutation.isPending || updateMutation.isPending;

  return (
    <div className="min-h-screen bg-[#F6F8FC] px-3 py-5 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-5 sm:space-y-7">

        {/* Header */}

        <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-blue-700 via-blue-600 to-indigo-600 p-5 text-white shadow-lg shadow-blue-200/50 sm:p-8">
          <div className="pointer-events-none absolute -right-10 -top-16 h-52 w-52 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-20 right-24 h-44 w-44 rounded-full bg-indigo-300/20 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-blue-50">
                <Sparkles size={14} />
                Companion Dashboard
              </div>

              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Your Availability
              </h1>

              <p className="mt-2 max-w-md text-sm leading-6 text-blue-100">
                Manage your schedule, control your booking hours and
                choose when you are available to meet.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm">
              <div className="rounded-xl bg-white/15 p-3">
                <CalendarCheck size={25} />
              </div>

              <div>
                <p className="text-xs text-blue-100">Active days</p>
                <p className="text-2xl font-bold">
                  {activeDays}
                  <span className="ml-1 text-sm font-normal text-blue-100">
                    / 7
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Alerts */}

        {message && (
          <Notice
            type={message.type}
            onClose={() => setMessage(null)}
          >
            {message.text}
          </Notice>
        )}

        {scheduleError && (
          <Notice type="error">
            {getErrorMessage(scheduleErrorDetails)}
          </Notice>
        )}

        {/* Stats */}

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
          {[
            {
              label: "Total time slots",
              value: availabilities.length,
              icon: Clock3,
              color: "blue",
            },
            {
              label: "Active slots",
              value: activeSlots.length,
              icon: CheckCircle2,
              color: "green",
            },
            {
              label: "Blocked dates",
              value: blockedDates.length,
              icon: Ban,
              color: "red",
              className: "col-span-2 sm:col-span-1",
            },
          ].map((item) => {
            const Icon = item.icon;

            const colors = {
              blue: "bg-blue-50 text-blue-600",
              green: "bg-green-50 text-green-600",
              red: "bg-red-50 text-red-600",
            };

            return (
              <div
                key={item.label}
                className={`rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5 ${item.className || ""}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-medium text-slate-500 sm:text-sm">
                    {item.label}
                  </p>

                  <div className={`rounded-xl p-2 ${colors[item.color]}`}>
                    <Icon size={18} />
                  </div>
                </div>

                <p className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">
                  {item.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* Weekly Schedule */}

        <section className="rounded-3xl border border-slate-100 bg-white p-4 shadow-sm sm:p-6">
          <SectionTitle
            icon={CalendarDays}
            title="Weekly schedule"
            subtitle="Choose your available days and working hours."
          />

          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
              <Loader2 size={20} className="animate-spin" />
              Loading your schedule...
            </div>
          ) : (
            <form onSubmit={handleSaveSchedule}>
              <div className="mb-5 rounded-2xl bg-slate-50 p-4">
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <Globe size={16} className="text-blue-600" />
                  Your timezone
                </label>

                <input
                  type="text"
                  value={timezone}
                  onChange={(event) => setTimezone(event.target.value)}
                  required
                  maxLength={100}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50 sm:max-w-sm"
                  placeholder="Asia/Kolkata"
                />

                <p className="mt-2 text-xs text-slate-400">
                  All availability times will follow this timezone.
                </p>
              </div>

              <div className="space-y-3">
                {slots.map((slot, index) => (
                  <div
                    key={index}
                    className={`rounded-2xl border p-4 transition ${
                      slot.isActive
                        ? "border-blue-100 bg-blue-50/30"
                        : "border-slate-200 bg-slate-50"
                    }`}
                  >
                    <div className="mb-4 flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Time slot {index + 1}
                      </span>

                      <div className="flex items-center gap-3">
                        <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-600">
                          <input
                            type="checkbox"
                            checked={slot.isActive}
                            onChange={(event) =>
                              handleSlotChange(
                                index,
                                "isActive",
                                event.target.checked
                              )
                            }
                            className="h-4 w-4 accent-blue-600"
                          />
                          Active
                        </label>

                        <button
                          type="button"
                          onClick={() => handleRemoveSlot(index)}
                          disabled={slots.length === 1}
                          aria-label="Remove time slot"
                          className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 disabled:opacity-30"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <label className="mb-2 block text-xs font-semibold text-slate-600">
                          Day
                        </label>

                        <select
                          value={slot.dayOfWeek}
                          onChange={(event) =>
                            handleSlotChange(
                              index,
                              "dayOfWeek",
                              event.target.value
                            )
                          }
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500"
                        >
                          {WEEK_DAYS.map((day) => (
                            <option key={day} value={day}>
                              {DAY_LABELS[day]}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-2 block text-xs font-semibold text-slate-600">
                          Start time
                        </label>

                        <input
                          type="time"
                          value={slot.startTime}
                          onChange={(event) =>
                            handleSlotChange(
                              index,
                              "startTime",
                              event.target.value
                            )
                          }
                          required
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-xs font-semibold text-slate-600">
                          End time
                        </label>

                        <input
                          type="time"
                          value={slot.endTime}
                          onChange={(event) =>
                            handleSlotChange(
                              index,
                              "endTime",
                              event.target.value
                            )
                          }
                          required
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={handleAddSlot}
                  disabled={slots.length >= 21}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-100 disabled:opacity-50"
                >
                  <Plus size={17} />
                  Add time slot
                </button>

                <button
                  type="submit"
                  disabled={isSaving || isLoading}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-blue-200 transition hover:bg-blue-700 disabled:opacity-50"
                >
                  {isSaving ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <Save size={17} />
                  )}

                  {isSaving
                    ? "Saving..."
                    : hasExistingSchedule
                      ? "Save changes"
                      : "Create schedule"}
                </button>
              </div>

              <p className="mt-3 text-center text-xs text-slate-400 sm:text-left">
                Maximum 21 slots. Overlapping active time ranges are not allowed.
              </p>
            </form>
          )}
        </section>

        {/* Saved Schedule */}

        <section className="rounded-3xl border border-slate-100 bg-white p-4 shadow-sm sm:p-6">
          <SectionTitle
            icon={Timer}
            title="Saved availability"
            subtitle="A quick overview of your saved weekly schedule."
          />

          {isLoading ? (
            <div className="py-8 text-center text-sm text-slate-500">
              Loading...
            </div>
          ) : availabilities.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title="No schedule available"
              description="Create your weekly schedule to let customers know when you are available."
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {WEEK_DAYS.map((day) => {
                const daySlots = availabilities.filter(
                  (item) => item.dayOfWeek === day
                );

                const enabled = daySlots.some((item) => item.isActive);

                return (
                  <div
                    key={day}
                    className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="text-sm font-bold text-slate-800">
                        {DAY_LABELS[day]}
                      </h3>

                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                          enabled
                            ? "bg-green-100 text-green-700"
                            : "bg-slate-200 text-slate-500"
                        }`}
                      >
                        {enabled ? "Available" : "Unavailable"}
                      </span>
                    </div>

                    {daySlots.length ? (
                      <div className="space-y-2">
                        {daySlots.map((item, index) => (
                          <div
                            key={item.id || index}
                            className={`flex items-center gap-2 rounded-xl bg-white p-3 text-xs ${
                              item.isActive
                                ? "text-slate-700"
                                : "text-slate-400"
                            }`}
                          >
                            <Clock3
                              size={14}
                              className={
                                item.isActive
                                  ? "text-blue-600"
                                  : "text-slate-400"
                              }
                            />

                            <span className="font-semibold">
                              {formatTime(item.startTime)}
                              {" - "}
                              {formatTime(item.endTime)}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="rounded-xl bg-white p-3 text-xs text-slate-400">
                        No time slots added
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Block Date */}

        <section className="rounded-3xl border border-slate-100 bg-white p-4 shadow-sm sm:p-6">
          <SectionTitle
            icon={Ban}
            title="Block a date"
            subtitle="Take a day off by preventing bookings on a specific date."
          />

          <form onSubmit={handleBlockDate}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-bold text-slate-600">
                  Select date
                </label>

                <input
                  type="date"
                  value={blockedDate}
                  min={getToday()}
                  onChange={(event) =>
                    setBlockedDate(event.target.value)
                  }
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold text-slate-600">
                  Reason (optional)
                </label>

                <input
                  type="text"
                  value={blockReason}
                  onChange={(event) =>
                    setBlockReason(event.target.value)
                  }
                  maxLength={500}
                  placeholder="Personal work, holiday..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={blockMutation.isPending}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-red-50 px-5 py-3 text-sm font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-50 sm:w-auto"
            >
              {blockMutation.isPending ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Ban size={17} />
              )}
              Block this date
            </button>
          </form>
        </section>

        {/* Blocked Dates */}

        <section className="rounded-3xl border border-slate-100 bg-white p-4 shadow-sm sm:p-6">
          <SectionTitle
            icon={CalendarDays}
            title="Blocked dates"
            subtitle="Dates when customers cannot book you."
          />

          {isLoading ? (
            <div className="py-8 text-center text-sm text-slate-500">
              Loading...
            </div>
          ) : blockedDates.length === 0 ? (
            <EmptyState
              icon={ShieldCheck}
              title="No blocked dates"
              description="Your calendar has no blocked dates. You are available according to your weekly schedule."
            />
          ) : (
            <div className="space-y-3">
              {blockedDates.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-3 rounded-2xl border border-red-100 bg-red-50/40 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
                      <CalendarDays size={20} />
                    </div>

                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        {formatDate(item.blockedDate)}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {item.reason || "No reason provided"}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveBlockedDate(item.id)}
                    disabled={removeBlockMutation.isPending}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 size={15} />
                    Unblock date
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Public Slot Checker */}

        <section className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
          <button
            type="button"
            onClick={() => setShowPublicChecker((value) => !value)}
            className="flex w-full items-center justify-between gap-3 p-5 text-left sm:p-6"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <Search size={21} />
              </div>

              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Public slot checker
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Check available booking slots for any companion.
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-slate-100 p-2 text-slate-600">
              {showPublicChecker ? (
                <ChevronUp size={19} />
              ) : (
                <ChevronDown size={19} />
              )}
            </div>
          </button>

          {showPublicChecker && (
            <div className="border-t border-slate-100 p-5 sm:p-6">
              <form onSubmit={handleSearchSlots}>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label className="mb-2 block text-xs font-bold text-slate-600">
                      Companion profile ID
                    </label>

                    <input
                      type="text"
                      value={companionId}
                      onChange={(event) => {
                        setCompanionId(event.target.value);
                        setShouldSearchSlots(false);
                      }}
                      required
                      placeholder="Enter profile UUID"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-bold text-slate-600">
                      Date
                    </label>

                    <input
                      type="date"
                      value={searchDate}
                      min={getToday()}
                      onChange={(event) => {
                        setSearchDate(event.target.value);
                        setShouldSearchSlots(false);
                      }}
                      required
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-bold text-slate-600">
                      Slot duration
                    </label>

                    <select
                      value={slotDuration}
                      onChange={(event) => {
                        setSlotDuration(event.target.value);
                        setShouldSearchSlots(false);
                      }}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:bg-white"
                    >
                      <option value="30">30 Minutes</option>
                      <option value="60">1 Hour</option>
                      <option value="90">1.5 Hours</option>
                      <option value="120">2 Hours</option>
                      <option value="180">3 Hours</option>
                      <option value="240">4 Hours</option>
                      <option value="360">6 Hours</option>
                      <option value="480">8 Hours</option>
                      <option value="720">12 Hours</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={publicSlotsLoading}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:opacity-50 sm:w-auto"
                >
                  {publicSlotsLoading ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <Search size={17} />
                  )}
                  Check availability
                </button>
              </form>

              {publicSlotsError && shouldSearchSlots && (
                <div className="mt-5">
                  <Notice type="error">
                    {getErrorMessage(publicSlotsErrorDetails)}
                  </Notice>
                </div>
              )}

              {shouldSearchSlots &&
                !publicSlotsLoading &&
                !publicSlotsError && (
                  <div className="mt-6 border-t border-slate-100 pt-5">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          Available slots
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          {publicSlotsData?.date || searchDate}
                          {" · "}
                          {publicSlotsData?.timezone || "Asia/Kolkata"}
                        </p>
                      </div>

                      <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-700">
                        {publicSlots.length} available
                      </span>
                    </div>

                    {publicSlotsData?.message && (
                      <p className="mb-4 rounded-xl bg-amber-50 p-3 text-xs text-amber-700">
                        {publicSlotsData.message}
                      </p>
                    )}

                    {publicSlots.length === 0 ? (
                      <EmptyState
                        icon={Clock3}
                        title="No slots available"
                        description="There are no available booking slots for the selected date."
                      />
                    ) : (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {publicSlots.map((slot, index) => (
                          <div
                            key={`${slot.startsAt || slot.startTime}-${index}`}
                            className="flex items-center justify-between gap-3 rounded-2xl border border-green-100 bg-green-50/50 p-4"
                          >
                            <div>
                              <p className="text-sm font-bold text-slate-800">
                                {formatTime(slot.startTime)}
                                {" - "}
                                {formatTime(slot.endTime)}
                              </p>

                              <p className="mt-1 text-xs text-slate-500">
                                {slotDuration} minutes
                              </p>
                            </div>

                            <span className="rounded-full bg-green-100 px-2.5 py-1 text-[10px] font-bold text-green-700">
                              Available
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
            </div>
          )}
        </section>

        {/* Footer note */}

        <div className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
          <ShieldCheck
            size={19}
            className="mt-0.5 shrink-0 text-blue-600"
          />

          <div>
            <p className="text-xs font-bold text-blue-900">
              Keep your availability updated
            </p>
            <p className="mt-1 text-xs leading-5 text-blue-700">
              Customers can only request bookings during your available
              hours. Keep your schedule accurate to avoid booking conflicts.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
