"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";

import {
  CalendarDays,
  ExternalLink,
  Clock3,
  MapPin,
  Search,
  Filter,
  Eye,
  X,
  Check,
  XCircle,
  Ban,
  Loader2,
  CalendarCheck,
  MessageSquare,
  IndianRupee,
  ChevronRight,
  RefreshCw,
  ClipboardList,
  ArrowLeft,
  CalendarClock,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";

import {
  useMyBookings,
  useBookingById,
  useCancelBooking,
  useRespondToBooking,
} from "@/hooks/useBooking";

import MeetupSection from "@/components/booking/MeetupSection";

// ============================================
// HELPERS
// ============================================

const getBookings = (response) => {
  const candidates = [
    response?.data?.bookings,
    response?.data?.items,
    response?.data?.data?.bookings,
    response?.data?.data?.items,
    response?.data?.data,
    response?.bookings,
    response?.items,
    response?.data,
  ];

  return candidates.find(Array.isArray) || [];
};

const getBooking = (response) => {
  const candidates = [
    response?.data?.booking,
    response?.data?.data?.booking,
    response?.data?.data,
    response?.booking,
    response?.data,
  ];

  return (
    candidates.find(
      (item) =>
        item &&
        !Array.isArray(item) &&
        typeof item === "object"
    ) || null
  );
};

const formatDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatAmount = (value) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
};

// ============================================
// BOOKING STATUS STYLES
// ============================================

const getStatusStyle = (status) => {
  const styles = {
    PENDING:
      "bg-amber-50 text-amber-700 border-amber-200",

    ACCEPTED:
      "bg-emerald-50 text-emerald-700 border-emerald-200",

    REJECTED:
      "bg-red-50 text-red-700 border-red-200",

    CANCELLED:
      "bg-slate-100 text-slate-600 border-slate-200",

    COMPLETED:
      "bg-blue-50 text-blue-700 border-blue-200",

    MEETUP_STARTED:
      "bg-emerald-100 text-emerald-700 border-emerald-300",

    MEETUP_COMPLETED:
      "bg-blue-100 text-blue-700 border-blue-300",
  };

  return (
    styles[status] ||
    "bg-slate-100 text-slate-600 border-slate-200"
  );
};

// ============================================
// BOOKING STATUS LABELS
// ============================================

const getStatusLabel = (status) => {
  const labels = {
    PENDING: "Pending",
    ACCEPTED: "Accepted",
    REJECTED: "Rejected",
    CANCELLED: "Cancelled",
    COMPLETED: "Completed",
    MEETUP_STARTED: "Meetup Started",
    MEETUP_COMPLETED: "Meetup Completed",
  };

  return labels[status] || status || "Unknown";
};

const getErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    "Something went wrong. Please try again."
  );
};

const getPersonName = (booking, isIncoming) => {
  if (isIncoming) {
    return (
      booking?.customer?.name ||
      booking?.customer?.firstName ||
      "Customer"
    );
  }

  return (
    booking?.companionProfile?.displayName ||
    booking?.companionProfile?.user?.name ||
    "Companion"
  );
};

const getPersonImage = (booking, isIncoming) => {
  if (isIncoming) {
    return (
      booking?.customer?.profilePhoto ||
      booking?.customer?.avatar ||
      null
    );
  }

  return (
    booking?.companionProfile?.user?.profilePhoto ||
    booking?.companionProfile?.profilePhoto ||
    null
  );
};

// ============================================
// VIEW LOCATION BUTTON
// ============================================

function ViewLocationButton({ booking }) {
  if (
    booking?.latitude == null ||
    booking?.longitude == null ||
    String(booking.latitude).trim() === "" ||
    String(booking.longitude).trim() === ""
  ) {
    return null;
  }

  const latitude = Number(booking.latitude);
  const longitude = Number(booking.longitude);

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return null;
  }

  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;

  return (
    <a
      href={mapUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs font-bold text-blue-600 transition hover:bg-blue-100 active:scale-95 sm:text-sm"
    >
      <MapPin size={16} />

      View Location

      <ExternalLink size={14} />
    </a>
  );
}

// ============================================
// STATUS BADGE
// ============================================

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border px-3 py-1 text-[11px] font-bold ${getStatusStyle(
        status
      )}`}
    >
      <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current" />

      {getStatusLabel(status)}
    </span>
  );
}

// ============================================
// EMPTY STATE
// ============================================

function EmptyState({
  title,
  description,
  showExplore = true,
}) {
  return (
    <div className="rounded-3xl border border-slate-100 bg-white px-5 py-12 text-center shadow-sm">

      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
        <CalendarCheck size={28} />
      </div>

      <h3 className="mt-5 text-lg font-bold text-slate-900">
        {title}
      </h3>

      <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-slate-500">
        {description}
      </p>

      {showExplore && (
        <Link
          href="/buddy"
          className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white transition active:scale-95 hover:bg-blue-700"
        >
          Explore companions

          <ChevronRight size={17} />
        </Link>
      )}

    </div>
  );
}

// ============================================
// DETAIL ITEM
// ============================================

function DetailItem({ icon, label, value }) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3.5">

      <div className="flex items-center gap-2 text-slate-400">

        {icon}

        <span className="text-xs font-medium">
          {label}
        </span>

      </div>

      <p className="mt-2 wrap-break-word text-sm font-bold text-slate-800">
        {value || "Not available"}
      </p>

    </div>
  );
}

// ============================================
// BOOKING DETAILS BOTTOM SHEET
// ============================================

function BookingDetailsSheet({
  bookingId,
  onClose,
}) {
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useBookingById(bookingId);

  const booking = getBooking(data);

  if (!bookingId) return null;

  return (
    <div
      className="fixed inset-0 z-70 flex items-end justify-center bg-slate-950/50 sm:items-center sm:p-5"
      onClick={onClose}
    >
      <div
        className="max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-t-[28px] bg-white shadow-2xl sm:rounded-3xl"
        onClick={(event) =>
          event.stopPropagation()
        }
      >

        {/* Header */}

        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4">

          <div>

            <h2 className="text-lg font-bold text-slate-900">
              Booking details
            </h2>

            <p className="mt-0.5 text-xs text-slate-500">
              Your booking information
            </p>

          </div>

          <button
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-600 active:scale-95"
            aria-label="Close details"
          >
            <X size={19} />
          </button>

        </div>

        <div className="p-4 sm:p-5">

          {isLoading ? (

            <div className="flex min-h-48 items-center justify-center">

              <Loader2
                className="animate-spin text-blue-600"
                size={30}
              />

            </div>

          ) : isError ? (

            <div className="py-10 text-center">

              <p className="text-sm text-red-600">
                {getErrorMessage(error)}
              </p>

              <button
                onClick={() => refetch()}
                className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white"
              >
                <RefreshCw size={15} />

                Try again
              </button>

            </div>

          ) : booking ? (

            <div className="space-y-5">

              {/* Booking ID */}

              <div className="rounded-2xl bg-blue-50 p-4">

                <div className="flex flex-wrap items-center justify-between gap-3">

                  <div className="min-w-0">

                    <p className="text-xs font-medium text-blue-600">
                      Booking ID
                    </p>

                    <p className="mt-1 break-all text-sm font-bold text-slate-800">
                      {booking.id}
                    </p>

                  </div>

                  <StatusBadge
                    status={booking.status}
                  />

                </div>

              </div>

              {/* Booking Information */}

              <div className="grid grid-cols-2 gap-3">

                <DetailItem
                  icon={<CalendarDays size={16} />}
                  label="Booking date"
                  value={formatDate(
                    booking.startsAt
                  )}
                />

                <DetailItem
                  icon={<Clock3 size={16} />}
                  label="Booking time"
                  value={formatTime(
                    booking.startsAt
                  )}
                />

                <DetailItem
                  icon={<CalendarClock size={16} />}
                  label="Duration"
                  value={`${booking.durationMinutes || 0} minutes`}
                />

                <DetailItem
                  icon={<IndianRupee size={16} />}
                  label="Total amount"
                  value={formatAmount(
                    booking.totalAmount
                  )}
                />

                <div className="col-span-2 space-y-3">

                  <DetailItem
                    icon={<MapPin size={16} />}
                    label="Meeting location"
                    value={booking.meetingLocation}
                  />

                  <ViewLocationButton
                    booking={booking}
                  />

                </div>

              </div>

              {/* Customer Note */}

              {booking.customerNote && (
                <div className="rounded-2xl border border-slate-100 p-4">

                  <div className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-700">

                    <MessageSquare
                      size={16}
                      className="text-blue-600"
                    />

                    Customer note

                  </div>

                  <p className="whitespace-pre-wrap text-sm leading-6 text-slate-600">
                    {booking.customerNote}
                  </p>

                </div>
              )}

              {/* Cancellation Reason */}

              {booking.cancellationReason && (
                <div className="rounded-2xl border border-red-100 bg-red-50 p-4">

                  <p className="text-sm font-bold text-red-700">
                    Cancellation reason
                  </p>

                  <p className="mt-1 text-sm text-red-600">
                    {booking.cancellationReason}
                  </p>

                </div>
              )}

              {/* Rejection Reason */}

              {booking.rejectionReason && (
                <div className="rounded-2xl border border-red-100 bg-red-50 p-4">

                  <p className="text-sm font-bold text-red-700">
                    Rejection reason
                  </p>

                  <p className="mt-1 text-sm text-red-600">
                    {booking.rejectionReason}
                  </p>

                </div>
              )}

              {/* Refresh Details */}

              <button
                onClick={() => refetch()}
                disabled={isFetching}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 text-sm font-bold text-slate-600 active:scale-[0.99] disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={
                    isFetching ? "animate-spin" : ""
                  }
                />

                Refresh details
              </button>

            </div>

          ) : (

            <p className="py-10 text-center text-sm text-slate-500">
              Booking details not found.
            </p>

          )}

        </div>

      </div>

    </div>
  );
}

// ============================================
// BOOKING CARD
// ============================================

function BookingCard({
  booking,
  isIncoming,
  onView,
  onCancel,
  onRespond,
  busy,
}) {
  const personName = getPersonName(
    booking,
    isIncoming
  );

  const image = getPersonImage(
    booking,
    isIncoming
  );

  const [showImagePopup, setShowImagePopup] = useState(false);

  const canCancel =
    !isIncoming &&
    ["PENDING", "ACCEPTED"].includes(
      booking.status
    );

  const canRespond =
    isIncoming &&
    booking.status === "PENDING";

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">

      <div className="p-3.5 sm:p-5">

        {/* User Information */}

        <div className="flex items-start gap-3">

          {image ? (
            <img
              src={image}
              alt={personName}
              onClick={() => setShowImagePopup(true)}
              className="h-12 w-12 shrink-0 cursor-pointer rounded-2xl object-cover"
            />
          ) : (
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-lg font-bold text-blue-600">
              {personName.charAt(0).toUpperCase()}
            </div>
          )}

          <div className="min-w-0 flex-1">

            <div className="flex flex-wrap items-center justify-between gap-2">

              <h3 className="truncate text-sm font-bold text-slate-900 sm:text-base">
                {personName}
              </h3>

              <StatusBadge
                status={booking.status}
              />

            </div>

            <p className="mt-1 text-xs text-slate-400">
              Booking #
              {String(booking.id || "").slice(0, 8)}
            </p>

            <p className="mt-1 text-xs font-medium text-blue-600">
              {isIncoming
                ? "Incoming request"
                : "Your booking"}
            </p>

          </div>

        </div>

        {/* Booking Date, Time, Duration and Amount */}

        <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl bg-slate-50 p-3">

          <div>

            <p className="text-[11px] font-medium text-slate-400">
              Date
            </p>

            <p className="mt-1 flex items-center gap-1.5 text-xs font-bold text-slate-700 sm:text-sm">

              <CalendarDays
                size={14}
                className="shrink-0 text-blue-500"
              />

              {formatDate(booking.startsAt)}

            </p>

          </div>

          <div>

            <p className="text-[11px] font-medium text-slate-400">
              Time
            </p>

            <p className="mt-1 flex items-center gap-1.5 text-xs font-bold text-slate-700 sm:text-sm">

              <Clock3
                size={14}
                className="shrink-0 text-blue-500"
              />

              {formatTime(booking.startsAt)}

            </p>

          </div>

          <div>

            <p className="text-[11px] font-medium text-slate-400">
              Duration
            </p>

            <p className="mt-1 text-xs font-bold text-slate-700 sm:text-sm">
              {booking.durationMinutes || 0} minutes
            </p>

          </div>

          <div>

            <p className="text-[11px] font-medium text-slate-400">
              Amount
            </p>

            <p className="mt-1 text-sm font-extrabold text-slate-900">
              {formatAmount(booking.totalAmount)}
            </p>

          </div>

        </div>

        {/* Meeting Location */}

        {booking.meetingLocation && (
          <div className="mt-3 flex items-start gap-2">

            <MapPin
              size={15}
              className="mt-0.5 shrink-0 text-slate-400"
            />

            <p className="text-xs leading-5 text-slate-500">
              {booking.meetingLocation}
            </p>

          </div>
        )}

        {/* View Meeting Location */}

        <div className="mt-3 empty:hidden">

          <ViewLocationButton booking={booking} />

        </div>

        {/* ===================================== */}
        {/* MEETUP SECTION — NEW                  */}
        {/* ===================================== */}

        <MeetupSection
          booking={booking}
          isIncoming={isIncoming}
          busy={busy}
        />

        {/* ===================================== */}
        {/* BOOKING ACTIONS                       */}
        {/* ===================================== */}

        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">

          {/* Details Button */}

          <button
            onClick={() => onView(booking.id)}
            className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 transition active:scale-95 hover:bg-slate-50 sm:text-sm"
          >
            <Eye size={16} />

            Details
          </button>

          {/* Cancel Button */}

          {canCancel && (
            <button
              onClick={() => onCancel(booking)}
              disabled={busy}
              className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-red-100 bg-red-50 text-xs font-bold text-red-600 transition active:scale-95 disabled:opacity-50 sm:text-sm"
            >
              <Ban size={16} />

              Cancel
            </button>
          )}

          {/* Accept and Reject Buttons */}

          {canRespond && (
            <>

              <button
                onClick={() =>
                  onRespond(booking, "ACCEPTED")
                }
                disabled={busy}
                className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 text-xs font-bold text-white transition active:scale-95 disabled:opacity-50 sm:text-sm"
              >
                {busy ? (

                  <Loader2
                    size={15}
                    className="animate-spin"
                  />

                ) : (

                  <Check size={16} />

                )}

                Accept

              </button>

              <button
                onClick={() =>
                  onRespond(booking, "REJECTED")
                }
                disabled={busy}
                className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-red-50 text-xs font-bold text-red-600 transition active:scale-95 disabled:opacity-50 sm:text-sm"
              >
                <XCircle size={16} />

                Reject
              </button>

            </>
          )}

          {/* No Actions Available */}

          {!canCancel &&
            !canRespond &&
            booking.status !== "ACCEPTED" &&
            booking.status !== "MEETUP_STARTED" && (
              <div className="flex min-h-11 items-center justify-center rounded-xl bg-slate-50 text-xs font-semibold text-slate-400">
                No actions available
              </div>
            )}

        </div>

      </div>

      {showImagePopup && (
  <div
    className="fixed inset-0 z-100 flex items-center justify-center bg-black/80 p-4"
    onClick={() => setShowImagePopup(false)}
  >
    <img
      src={image}
      alt={personName}
      onClick={(event) => event.stopPropagation()}
      className="max-h-[85vh] max-w-full rounded-xl object-contain"
    />
  </div>
)}

    </article>
  );
}

// ============================================
// MAIN BOOKINGS PAGE
// ============================================

export default function BookingsPage() {
  const auth = useAuth();

  const user =
    auth?.user ||
    auth?.currentUser ||
    null;

  const [activeTab, setActiveTab] =
    useState("ALL");

  const [statusFilter, setStatusFilter] =
    useState("ALL");

  const [search, setSearch] =
    useState("");

  const [
    selectedBookingId,
    setSelectedBookingId,
  ] = useState(null);

  const [cancelTarget, setCancelTarget] =
    useState(null);

  const [cancelReason, setCancelReason] =
    useState("");

  const [actionError, setActionError] =
    useState("");

  // ============================================
  // FETCH BOOKINGS
  // ============================================

  // API limit must not exceed 50.

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useMyBookings(
    {
      page: 1,
      limit: 50,
    },
    {
      enabled: Boolean(user?.id),
    }
  );

  const cancelMutation = useCancelBooking();

  const respondMutation = useRespondToBooking();

  const bookings = useMemo(
    () => getBookings(data),
    [data]
  );

  // ============================================
  // SEPARATE MY BOOKINGS AND INCOMING REQUESTS
  // ============================================

  const {
    myBookings,
    incomingRequests,
  } = useMemo(() => {
    const own = [];

    const incoming = [];

    bookings.forEach((booking) => {
      const customerId =
        booking.customerId ||
        booking.customer?.id;

      const companionOwnerId =
        booking.companionProfile?.userId ||
        booking.companionProfile?.user?.id;

      if (
        user?.id &&
        companionOwnerId === user.id
      ) {
        incoming.push(booking);

      } else if (
        !user?.id ||
        customerId === user.id
      ) {
        own.push(booking);
      }
    });

    return {
      myBookings: own,
      incomingRequests: incoming,
    };
  }, [bookings, user?.id]);

  // ============================================
  // SEARCH AND FILTER BOOKINGS
  // ============================================

  const visibleBookings = useMemo(() => {
    let list =
      activeTab === "REQUESTS"
        ? incomingRequests
        : activeTab === "MY_BOOKINGS"
          ? myBookings
          : [
            ...myBookings,
            ...incomingRequests,
          ];

    if (statusFilter !== "ALL") {
      list = list.filter(
        (booking) =>
          booking.status === statusFilter
      );
    }

    if (search.trim()) {
      const searchValue =
        search.toLowerCase().trim();

      list = list.filter((booking) => {
        const personName =
          booking.companionProfile?.displayName ||
          booking.companionProfile?.user?.name ||
          booking.customer?.name ||
          "";

        return (
          String(booking.id || "")
            .toLowerCase()
            .includes(searchValue) ||

          String(personName)
            .toLowerCase()
            .includes(searchValue) ||

          String(booking.meetingLocation || "")
            .toLowerCase()
            .includes(searchValue)
        );
      });
    }

    return [...list].sort(
      (a, b) =>
        new Date(b.createdAt || b.startsAt) -
        new Date(a.createdAt || a.startsAt)
    );
  }, [
    activeTab,
    statusFilter,
    search,
    myBookings,
    incomingRequests,
  ]);

  const isActionPending =
    cancelMutation.isPending ||
    respondMutation.isPending;

  // ============================================
  // CANCEL BOOKING
  // ============================================

  const handleCancel = async () => {
    if (
      !cancelTarget ||
      !cancelReason.trim()
    ) {
      return;
    }

    setActionError("");

    try {
      await cancelMutation.mutateAsync({
        id: cancelTarget.id,

        payload: {
          cancellationReason:
            cancelReason.trim(),
        },
      });

      setCancelTarget(null);

      setCancelReason("");

      await refetch();

    } catch (error) {
      setActionError(
        getErrorMessage(error)
      );
    }
  };

  // ============================================
  // ACCEPT / REJECT BOOKING
  // ============================================

  const handleRespond = async (
    booking,
    status
  ) => {
    const confirmed = window.confirm(
      status === "ACCEPTED"
        ? "Are you sure you want to accept this booking request?"
        : "Are you sure you want to reject this booking request?"
    );

    if (!confirmed) return;

    setActionError("");

    try {
      await respondMutation.mutateAsync({
        id: booking.id,

        payload: {
          status,
        },
      });

      await refetch();

    } catch (error) {
      setActionError(
        getErrorMessage(error)
      );
    }
  };

  // ============================================
  // TAB BUTTON
  // ============================================

  const tabButton = (
    key,
    label,
    count
  ) => (
    <button
      key={key}
      onClick={() => {
        setActiveTab(key);
        setStatusFilter("ALL");
      }}
      className={`flex min-h-10 shrink-0 items-center gap-2 rounded-xl px-4 text-xs font-bold transition sm:text-sm ${activeTab === key
          ? "bg-blue-600 text-white shadow-sm"
          : "bg-transparent text-slate-500 hover:bg-slate-100"
        }`}
    >

      {label}

      <span
        className={`rounded-full px-2 py-0.5 text-[10px] ${activeTab === key
            ? "bg-white/20 text-white"
            : "bg-slate-200 text-slate-600"
          }`}
      >
        {count}
      </span>

    </button>
  );

  // ============================================
  // PAGE UI
  // ============================================

  return (
    <main className="min-h-screen bg-[#F5F7FB] px-3 pb-28 pt-4 sm:px-6 sm:py-6 lg:px-8">

      <div className="mx-auto max-w-6xl">

        {/* ===================================== */}
        {/* HEADER                                */}
        {/* ===================================== */}

        <div className="mb-5 flex items-center justify-between gap-3 sm:mb-7">

          <div>

            <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Buddy Dashboard
            </p>

            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              My Bookings
            </h1>

            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Manage your bookings and requests
            </p>

          </div>

          <button
            onClick={() => refetch()}
            disabled={isFetching}
            aria-label="Refresh bookings"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm transition active:scale-95 disabled:opacity-50"
          >
            <RefreshCw
              size={18}
              className={
                isFetching ? "animate-spin" : ""
              }
            />
          </button>

        </div>

        {/* ===================================== */}
        {/* STATISTICS                            */}
        {/* ===================================== */}

        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">

          {[
            {
              label: "My bookings",

              value: myBookings.length,

              icon: <CalendarDays size={18} />,
            },

            {
              label: "Requests",

              value: incomingRequests.length,

              icon: <ClipboardList size={18} />,
            },

            {
              label: "Pending",

              value: bookings.filter(
                (b) => b.status === "PENDING"
              ).length,

              icon: <Clock3 size={18} />,
            },

            {
              label: "Completed",

              value: bookings.filter(
                (b) =>
                  [
                    "COMPLETED",
                    "MEETUP_COMPLETED",
                  ].includes(b.status)
              ).length,

              icon: <Check size={18} />,
            },

          ].map((item) => (

            <div
              key={item.label}
              className="rounded-2xl border border-slate-100 bg-white p-3.5 shadow-sm sm:p-4"
            >

              <div className="flex items-center justify-between gap-2">

                <span className="text-xs font-medium text-slate-500">
                  {item.label}
                </span>

                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  {item.icon}
                </span>

              </div>

              <p className="mt-2 text-2xl font-extrabold text-slate-900">
                {item.value}
              </p>

            </div>

          ))}

        </div>

        {/* ===================================== */}
        {/* TABS                                  */}
        {/* ===================================== */}

        <div className="mb-4 flex gap-1 overflow-x-auto rounded-2xl border border-slate-100 bg-white p-1.5 shadow-sm">

          {tabButton(
            "ALL",
            "All",
            myBookings.length +
            incomingRequests.length
          )}

          {tabButton(
            "MY_BOOKINGS",
            "My bookings",
            myBookings.length
          )}

          {tabButton(
            "REQUESTS",
            "Requests",
            incomingRequests.length
          )}

        </div>

        {/* ===================================== */}
        {/* SEARCH AND FILTER                     */}
        {/* ===================================== */}

        <div className="mb-5 rounded-2xl border border-slate-100 bg-white p-3 shadow-sm">

          <div className="relative">

            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search booking or location..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-50"
            />

          </div>

          <div className="mt-3 flex items-center gap-2">

            <Filter
              size={16}
              className="shrink-0 text-slate-400"
            />

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              className="h-10 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 outline-none focus:border-blue-400 sm:text-sm"
            >

              <option value="ALL">
                All statuses
              </option>

              <option value="PENDING">
                Pending
              </option>

              <option value="ACCEPTED">
                Accepted
              </option>

              <option value="MEETUP_STARTED">
                Meetup Started
              </option>

              <option value="MEETUP_COMPLETED">
                Meetup Completed
              </option>

              <option value="REJECTED">
                Rejected
              </option>

              <option value="CANCELLED">
                Cancelled
              </option>

              <option value="COMPLETED">
                Completed
              </option>

            </select>

            {(search ||
              statusFilter !== "ALL") && (

                <button
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("ALL");
                  }}
                  className="flex h-10 shrink-0 items-center gap-1 rounded-xl bg-slate-100 px-3 text-xs font-bold text-slate-600"
                >
                  <X size={14} />

                  Clear
                </button>

              )}

          </div>

        </div>

        {/* ===================================== */}
        {/* ERROR MESSAGE                         */}
        {/* ===================================== */}

        {actionError && (
          <div className="mb-4 flex items-start justify-between gap-3 rounded-2xl border border-red-100 bg-red-50 p-3.5 text-sm text-red-700">

            <p>{actionError}</p>

            <button
              onClick={() => setActionError("")}
              aria-label="Dismiss error"
              className="shrink-0"
            >
              <X size={17} />
            </button>

          </div>
        )}

        {/* ===================================== */}
        {/* LOADING / ERROR / BOOKING LIST        */}
        {/* ===================================== */}

        {isLoading ? (

          <div className="flex min-h-64 flex-col items-center justify-center rounded-3xl bg-white">

            <Loader2
              size={30}
              className="animate-spin text-blue-600"
            />

            <p className="mt-3 text-sm font-medium text-slate-500">
              Loading bookings...
            </p>

          </div>

        ) : isError ? (

          <div className="rounded-3xl border border-red-100 bg-white p-7 text-center">

            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">

              <XCircle size={23} />

            </div>

            <p className="mt-3 text-sm font-semibold text-red-600">
              {getErrorMessage(error)}
            </p>

            <button
              onClick={() => refetch()}
              className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white active:scale-95"
            >
              <RefreshCw size={16} />

              Try again
            </button>

          </div>

        ) : visibleBookings.length === 0 ? (

          <EmptyState
            title={
              search ||
                statusFilter !== "ALL"
                ? "No matching bookings"
                : activeTab === "REQUESTS"
                  ? "No booking requests"
                  : "No bookings yet"
            }
            description={
              search ||
                statusFilter !== "ALL"
                ? "Try changing your search or status filter."
                : activeTab === "REQUESTS"
                  ? "Booking requests for your companion profile will appear here."
                  : "Explore companions and book an activity to see your bookings here."
            }
            showExplore={
              activeTab !== "REQUESTS"
            }
          />

        ) : (

          <div className="space-y-3">

            {visibleBookings.map((booking) => {
              const isIncoming =
                incomingRequests.some(
                  (item) =>
                    item.id === booking.id
                );

              return (
                <BookingCard
                  key={booking.id}

                  booking={booking}

                  isIncoming={isIncoming}

                  onView={setSelectedBookingId}

                  onCancel={(item) => {
                    setActionError("");
                    setCancelTarget(item);
                  }}

                  onRespond={handleRespond}

                  busy={isActionPending}
                />
              );
            })}

          </div>

        )}

        {/* ===================================== */}
        {/* RESULT COUNT                          */}
        {/* ===================================== */}

        {!isLoading &&
          !isError &&
          visibleBookings.length > 0 && (

            <p className="mt-5 text-center text-xs text-slate-400">

              Showing {visibleBookings.length} booking

              {visibleBookings.length !== 1
                ? "s"
                : ""}

            </p>

          )}

      </div>

      {/* ======================================= */}
      {/* BOOKING DETAILS BOTTOM SHEET            */}
      {/* ======================================= */}

      {selectedBookingId && (

        <BookingDetailsSheet
          bookingId={selectedBookingId}
          onClose={() =>
            setSelectedBookingId(null)
          }
        />

      )}

      {/* ======================================= */}
      {/* CANCEL BOOKING BOTTOM SHEET             */}
      {/* ======================================= */}

      {cancelTarget && (

        <div
          className="fixed inset-0 z-80 flex items-end justify-center bg-slate-950/50 sm:items-center sm:p-5"
          onClick={() => {
            if (!cancelMutation.isPending) {
              setCancelTarget(null);
              setCancelReason("");
              setActionError("");
            }
          }}
        >

          <div
            className="w-full max-w-md rounded-t-[28px] bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-slate-200 sm:hidden" />

            {/* Cancellation Header */}

            <div className="flex items-center justify-between">

              <div className="flex items-center gap-3">

                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">

                  <Ban size={21} />

                </div>

                <div>

                  <h2 className="text-lg font-bold text-slate-900">
                    Cancel booking
                  </h2>

                  <p className="text-xs text-slate-500">
                    This action will cancel your booking
                  </p>

                </div>

              </div>

              <button
                onClick={() => {
                  setCancelTarget(null);
                  setCancelReason("");
                  setActionError("");
                }}
                disabled={cancelMutation.isPending}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 disabled:opacity-50"
                aria-label="Close cancellation dialog"
              >
                <X size={18} />
              </button>

            </div>

            {/* Booking ID */}

            <div className="mt-5 rounded-xl bg-slate-50 p-3">

              <p className="text-xs text-slate-400">
                Booking ID
              </p>

              <p className="mt-1 break-all text-sm font-bold text-slate-700">
                {cancelTarget.id}
              </p>

            </div>

            {/* Cancellation Reason */}

            <label className="mt-5 block text-sm font-bold text-slate-700">
              Cancellation reason
            </label>

            <textarea
              value={cancelReason}
              onChange={(event) =>
                setCancelReason(event.target.value)
              }
              rows={3}
              placeholder="Please tell us why you want to cancel..."
              className="mt-2 w-full resize-none rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50"
            />

            {actionError && (

              <p className="mt-2 text-xs text-red-600">
                {actionError}
              </p>

            )}

            {/* Cancellation Actions */}

            <div className="mt-5 grid grid-cols-2 gap-3 pb-2">

              <button
                onClick={() => {
                  setCancelTarget(null);
                  setCancelReason("");
                  setActionError("");
                }}
                disabled={cancelMutation.isPending}
                className="min-h-12 rounded-xl border border-slate-200 text-sm font-bold text-slate-700 active:scale-95 disabled:opacity-50"
              >
                Keep booking
              </button>

              <button
                onClick={handleCancel}
                disabled={
                  cancelMutation.isPending ||
                  !cancelReason.trim()
                }
                className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-red-600 text-sm font-bold text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
              >

                {cancelMutation.isPending && (

                  <Loader2
                    size={16}
                    className="animate-spin"
                  />

                )}

                Confirm cancel

              </button>

            </div>

          </div>

        </div>

      )}

    </main>
  );
}