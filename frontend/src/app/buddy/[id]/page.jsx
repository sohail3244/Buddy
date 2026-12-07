"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import toast from "react-hot-toast";
import dynamic from "next/dynamic";

import {
  ArrowLeft,
  MapPin,
  IndianRupee,
  Heart,
  Languages,
  Star,
  CalendarDays,
  Loader2,
  Users,
  X,
  LocateFixed,
  CheckCircle2,
} from "lucide-react";

import { usePublicCompanionById } from "@/hooks/useCompanion";
import { useCreateBooking } from "@/hooks/useBooking";

// ============================================
// HELPERS
// ============================================

const LocationPicker = dynamic(
  () => import("@/components/LocationPicker"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-75 items-center justify-center rounded-xl bg-slate-100">
        <Loader2
          size={28}
          className="animate-spin text-blue-600"
        />
      </div>
    ),
  }
);

const getProfile = (response) => {
  const data = response?.data;

  // Axios response containing API response
  if (data?.data?.profile) return data.data.profile;

  if (data?.data?.companionProfile) {
    return data.data.companionProfile;
  }

  if (data?.data && !Array.isArray(data.data)) {
    return data.data;
  }

  // API response body directly
  if (data?.profile) return data.profile;

  if (data?.companionProfile) {
    return data.companionProfile;
  }

  // Direct companion profile object
  if (data?.id && data?.user) {
    return data;
  }

  return null;
};

const getLocalDate = () => {
  const date = new Date();

  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    date.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatPrice = (price) => {
  return Number(price || 0).toLocaleString("en-IN");
};

// ============================================
// ERROR MESSAGE HELPER
// ============================================

const getErrorMessage = (error) => {
  const message = error?.response?.data?.message;

  if (error?.code === "ERR_NETWORK") {
    return "Network error. Please check your internet connection.";
  }

  if (
    error?.code === "ECONNABORTED" ||
    error?.code === "ETIMEDOUT"
  ) {
    return "Request timed out. Please try again.";
  }

  if (error?.response?.status >= 500) {
    return "Unable to create booking. Please try again.";
  }

  if (Array.isArray(message)) {
    return message.join(". ");
  }

  if (typeof message === "string" && message.trim()) {
    return message;
  }

  return (
    error?.message ||
    "Unable to create booking. Please try again."
  );
};

// ============================================
// MAIN COMPONENT
// ============================================

export default function CompanionDetailPage() {
  const params = useParams();

  const id = params.id;

  // ==========================================
  // BOOKING FORM STATE
  // ==========================================

  const [showBookingForm, setShowBookingForm] =
    useState(false);

  const [bookingDate, setBookingDate] =
    useState("");

  const [bookingTime, setBookingTime] =
    useState("");

  const [durationMinutes, setDurationMinutes] =
    useState("120");

  const [meetingLocation, setMeetingLocation] =
    useState("");

  const [customerNote, setCustomerNote] =
    useState("");

  const [latitude, setLatitude] = useState(null);

  const [longitude, setLongitude] = useState(null);

  const [showMap, setShowMap] = useState(false);

  const [draftLocation, setDraftLocation] = useState(null);
  // ==========================================
  // COMPANION API
  // ==========================================

  const {
    data,
    isLoading,
    isError,
    refetch,
  } = usePublicCompanionById(id);

  // ==========================================
  // BOOKING API
  // ==========================================

  const {
    mutate: createBooking,
    isPending: isBookingPending,
  } = useCreateBooking();

  const companion = getProfile(data);

  // ==========================================
  // NATIVE FORM VALIDATION
  // ==========================================

  const handleInvalid = (event) => {
    event.preventDefault();

    const field = event.target;

    const firstInvalid =
      field.form?.querySelector(":invalid");

    if (
      firstInvalid &&
      firstInvalid !== field
    ) {
      return;
    }

    toast.error(field.validationMessage, {
      id: "booking-validation",
    });

    field.focus();
  };

  // ==========================================
  // BOOKING SUBMIT
  // ==========================================

  const handleOpenMap = () => {
    setDraftLocation(
      latitude !== null && longitude !== null
        ? { latitude, longitude }
        : null
    );

    setShowMap(true);
  };

  const handleLocationSelect = (location) => {
    setDraftLocation(location);
  };

  const handleConfirmLocation = () => {
    if (!draftLocation) {
      toast.error("Please select a location on the map.");
      return;
    }

    setLatitude(draftLocation.latitude);
    setLongitude(draftLocation.longitude);

    setShowMap(false);
    setDraftLocation(null);

    toast.success("Meeting location selected successfully.");
  };

  const handleCloseMap = () => {
    setShowMap(false);
    setDraftLocation(null);
  };

  const handleRemoveLocation = () => {
    setLatitude(null);
    setLongitude(null);
    setDraftLocation(null);
    setShowMap(false);

    toast.success("Location removed successfully.");
  };

  const handleBookingSubmit = (e) => {
    e.preventDefault();

    if (showMap) {
      toast.error("Please confirm or close the map.");
      return;
    }

    if (
      !bookingDate ||
      !bookingTime ||
      !meetingLocation.trim()
    ) {
      toast.error(
        "Please fill in all required fields."
      );

      return;
    }

    if (!companion?.id) {
      toast.error(
        "Companion profile is unavailable."
      );

      return;
    }

    const startsAt = new Date(
      `${bookingDate}T${bookingTime}`
    );

    if (Number.isNaN(startsAt.getTime())) {
      toast.error(
        "Please select a valid booking date and time."
      );

      return;
    }

    if (startsAt <= new Date()) {
      toast.error(
        "Please select a future date and time."
      );

      return;
    }

    const payload = {
      companionProfileId: companion.id,
      startsAt: startsAt.toISOString(),
      durationMinutes: Number(durationMinutes),
      meetingLocation: meetingLocation.trim(),
      customerNote: customerNote.trim(),

      latitude,
      longitude,
    };

    // Loading toast
    const toastId = toast.loading(
      "Creating your booking..."
    );

    createBooking(payload, {
      onSuccess: () => {
        toast.success(
          (t) => (
            <div>
              <p>
                Your booking request has been submitted
                successfully.
              </p>

              <Link
                href="/buddy/bookings"
                onClick={() => toast.dismiss(t.id)}
                className="mt-2 inline-block text-xs font-semibold underline"
              >
                View My Bookings
              </Link>
            </div>
          ),
          {
            id: toastId,
          }
        );

        setShowBookingForm(false);

        setBookingDate("");

        setBookingTime("");

        setDurationMinutes("120");

        setMeetingLocation("");

        setCustomerNote("");
        setLatitude(null);
        setLongitude(null);
        setShowMap(false);
        setDraftLocation(null);
      },

      onError: (error) => {
        toast.error(
          getErrorMessage(error),
          {
            id: toastId,
          }
        );
      },
    });
  };

  // ==========================================
  // LOADING STATE
  // ==========================================

  if (isLoading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-slate-50">
        <div className="text-center">
          <Loader2
            size={40}
            className="mx-auto animate-spin text-blue-600"
          />

          <p className="mt-3 text-sm text-slate-500">
            Loading companion profile...
          </p>
        </div>
      </div>
    );
  }

  // ==========================================
  // ERROR STATE
  // ==========================================

  if (isError || !companion) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center bg-slate-50 px-4 text-center">

        <Users
          size={55}
          className="text-slate-300"
        />

        <h2 className="mt-4 text-xl font-bold text-slate-900">
          Companion Not Found
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          This companion profile is unavailable or
          could not be loaded.
        </p>

        <div className="mt-6 flex gap-3">

          <button
            type="button"
            onClick={() => refetch()}
            className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Try Again
          </button>

          <Link
            href="/buddy"
            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            Back to Home
          </Link>

        </div>

      </div>
    );
  }

  // ==========================================
  // PROFILE DATA
  // ==========================================

  const companionUser = companion.user || {};

  const displayName =
    companionUser.name ||
    companion.displayName ||
    "Companion";

  const profilePhoto =
    companionUser.profilePhoto ||
    companion.profilePhoto ||
    null;

  const gender =
    companionUser.gender ||
    companion.gender ||
    null;

  const city =
    companionUser.city ||
    companion.city ||
    null;

  const state =
    companionUser.state ||
    companion.state ||
    null;

  const galleryPhotos = Array.isArray(
    companionUser.galleryPhotos
  )
    ? companionUser.galleryPhotos
    : [];

  const activities = Array.isArray(
    companion.activities
  )
    ? companion.activities
    : [];

  const languages = Array.isArray(
    companion.languages
  )
    ? companion.languages
    : [];

  const interests = Array.isArray(
    companion.interests
  )
    ? companion.interests
    : [];

  const gallery = Array.isArray(
    companion.gallery
  )
    ? companion.gallery
    : [];

  const photos = [
    profilePhoto,
    ...galleryPhotos,
    ...gallery,
  ].filter(
    (photo, index, array) =>
      typeof photo === "string" &&
      photo.trim() &&
      array.indexOf(photo) === index
  );

  const estimatedAmount =
    Number(companion.hourlyRate || 0) *
    (Number(durationMinutes) / 60);

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="min-h-screen bg-slate-50">

      <div className="mx-auto max-w-7xl px-4 py-6 sm:py-10">

        {/* Back Button */}

        <Link
          href="/buddy"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-blue-600"
        >
          <ArrowLeft size={18} />

          Back to Companions
        </Link>

        {/* ================================= */}
        {/* MAIN PROFILE */}
        {/* ================================= */}

        <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">

          <div className="grid grid-cols-1 lg:grid-cols-2">

            {/* ============================= */}
            {/* PROFILE IMAGES */}
            {/* ============================= */}

            <div className="bg-slate-100 p-3 sm:p-5">

              <div className="relative h-87.5 overflow-hidden rounded-2xl bg-slate-200 sm:h-120">

                {profilePhoto ? (

                  <img
                    src={profilePhoto}
                    alt={displayName}
                    className="h-full w-full object-cover"
                  />

                ) : (

                  <div className="flex h-full items-center justify-center">

                    <Users
                      size={80}
                      className="text-slate-400"
                    />

                  </div>

                )}

                <div className="absolute left-4 top-4 rounded-full bg-white/95 px-4 py-2 text-xs font-semibold text-green-700 shadow">

                  Approved Profile

                </div>

              </div>

              {/* Gallery */}

              {photos.length > 1 && (

                <div className="mt-3 grid grid-cols-4 gap-3">

                  {photos
                    .slice(1, 5)
                    .map((photo, index) => (

                      <div
                        key={`${photo}-${index}`}
                        className="h-20 overflow-hidden rounded-xl bg-white sm:h-24"
                      >

                        <img
                          src={photo}
                          alt={`${displayName} gallery ${index + 1}`}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />

                      </div>

                    ))}

                </div>

              )}

            </div>

            {/* ============================= */}
            {/* PROFILE INFORMATION */}
            {/* ============================= */}

            <div className="flex flex-col p-5 sm:p-8 lg:p-10">

              <div className="flex items-start justify-between gap-3">

                <div>

                  <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">

                    Buddy Companion

                  </p>

                  <h1 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">

                    {displayName}

                  </h1>

                </div>

                <div className="rounded-xl bg-pink-50 p-3 text-pink-500">

                  <Heart size={23} />

                </div>

              </div>

              {/* Location */}

              <div className="mt-4 flex items-center gap-2 text-sm text-slate-500">

                <MapPin
                  size={18}
                  className="text-blue-600"
                />

                {[city, state]
                  .filter(Boolean)
                  .join(", ") ||
                  "Location not specified"}

              </div>

              {/* Gender */}

              {gender && (

                <div className="mt-2 text-sm capitalize text-slate-500">

                  Gender:{" "}

                  {gender
                    .replaceAll("_", " ")
                    .toLowerCase()}

                </div>

              )}

              {/* Hourly Rate */}

              <div className="mt-7 rounded-2xl bg-blue-50 p-5">

                <p className="text-sm text-slate-500">

                  Hourly Rate

                </p>

                <div className="mt-2 flex items-center gap-1 text-3xl font-bold text-blue-700">

                  <IndianRupee size={27} />

                  {formatPrice(companion.hourlyRate)}

                  <span className="ml-1 text-sm font-normal text-slate-500">

                    / hour

                  </span>

                </div>

              </div>

              {/* About */}

              <div className="mt-7">

                <h2 className="text-lg font-bold text-slate-900">

                  About Me

                </h2>

                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">

                  {companion.bio ||
                    "No description available."}

                </p>

              </div>

              {/* Activities */}

              <div className="mt-7">

                <h2 className="text-lg font-bold text-slate-900">

                  Activities I Enjoy

                </h2>

                <div className="mt-3 flex flex-wrap gap-2">

                  {activities.length > 0 ? (

                    activities.map((activity) => (

                      <span
                        key={activity}
                        className="rounded-full bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700"
                      >

                        {activity.replaceAll("_", " ")}

                      </span>

                    ))

                  ) : (

                    <p className="text-sm text-slate-500">

                      No activities added.

                    </p>

                  )}

                </div>

              </div>

              {/* ============================= */}
              {/* BOOKING SECTION */}
              {/* ============================= */}

              <div className="mt-auto pt-8">

                {!showBookingForm ? (

                  <button
                    type="button"
                    onClick={() => {
                      setShowBookingForm(true);
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-4 text-sm font-semibold text-white shadow-lg shadow-blue-100 transition hover:bg-blue-700"
                  >

                    <CalendarDays size={19} />

                    Book This Companion

                  </button>

                ) : (

                  <form
                    onSubmit={handleBookingSubmit}
                    onInvalid={handleInvalid}
                    className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5"
                  >

                    {/* Form Heading */}

                    <div className="flex items-start justify-between gap-3">

                      <div>

                        <h2 className="text-xl font-bold text-slate-900">

                          Book {displayName}

                        </h2>

                        <p className="mt-1 text-sm text-slate-500">

                          Enter your preferred booking
                          details.

                        </p>

                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setShowBookingForm(false)
                        }
                        disabled={isBookingPending}
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-white hover:text-slate-700"
                      >

                        <X size={20} />

                      </button>

                    </div>

                    {/* ========================= */}
                    {/* BOOKING DATE */}
                    {/* ========================= */}

                    <div>

                      <label className="mb-2 block text-sm font-medium text-slate-700">

                        Booking Date *

                      </label>

                      <input
                        type="date"
                        required
                        min={getLocalDate()}
                        value={bookingDate}
                        onChange={(e) =>
                          setBookingDate(e.target.value)
                        }
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />

                    </div>

                    {/* ========================= */}
                    {/* BOOKING TIME */}
                    {/* ========================= */}

                    <div>

                      <label className="mb-2 block text-sm font-medium text-slate-700">

                        Booking Time *

                      </label>

                      <input
                        type="time"
                        required
                        value={bookingTime}
                        onChange={(e) =>
                          setBookingTime(e.target.value)
                        }
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />

                    </div>

                    {/* ========================= */}
                    {/* GEO LOCATION */}
                    {/* ========================= */}

                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Meeting Geo Location (Optional)
                      </label>

                      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">

                        <div className="flex items-start gap-3">

                          <div className="shrink-0 rounded-xl bg-blue-50 p-3 text-blue-600">
                            <MapPin size={22} />
                          </div>

                          <div>
                            <h3 className="text-sm font-semibold text-slate-900">
                              Select meeting location
                            </h3>

                            <p className="mt-1 text-xs leading-5 text-slate-500">
                              Select your exact meeting point on the map.
                              This location will be shared with your companion.
                            </p>
                          </div>

                        </div>

                        {/* OPEN MAP BUTTON */}

                        {!showMap && (
                          <button
                            type="button"
                            onClick={handleOpenMap}
                            disabled={isBookingPending}
                            className="flex w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-600 transition hover:bg-blue-100 disabled:opacity-50"
                          >
                            <MapPin size={18} />

                            {latitude !== null && longitude !== null
                              ? "Change Location"
                              : "Select Location on Map"}
                          </button>
                        )}

                        {/* MAP PICKER */}

                        {showMap && (
                          <div className="space-y-3">

                            <div className="flex items-center justify-between">

                              <h3 className="text-sm font-semibold text-slate-900">
                                Choose Meeting Point
                              </h3>

                              <button
                                type="button"
                                onClick={handleCloseMap}
                                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                              >
                                <X size={18} />
                              </button>

                            </div>

                            <LocationPicker
                              latitude={draftLocation?.latitude ?? null}
                              longitude={draftLocation?.longitude ?? null}
                              onSelect={handleLocationSelect}
                              disabled={isBookingPending}
                            />

                            <p className="text-center text-xs text-slate-500">
                              Click on the map or drag the marker to select
                              your meeting location.
                            </p>

                            {draftLocation && (
                              <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3">

                                <div>
                                  <p className="text-xs text-slate-500">
                                    Latitude
                                  </p>

                                  <p className="break-all text-sm font-semibold">
                                    {draftLocation.latitude.toFixed(7)}
                                  </p>
                                </div>

                                <div>
                                  <p className="text-xs text-slate-500">
                                    Longitude
                                  </p>

                                  <p className="break-all text-sm font-semibold">
                                    {draftLocation.longitude.toFixed(7)}
                                  </p>
                                </div>

                              </div>
                            )}

                            <button
                              type="button"
                              onClick={handleConfirmLocation}
                              disabled={!draftLocation || isBookingPending}
                              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <CheckCircle2 size={18} />

                              Confirm Location
                            </button>

                          </div>
                        )}

                        {/* CONFIRMED LOCATION */}

                        {!showMap &&
                          latitude !== null &&
                          longitude !== null && (

                            <div className="space-y-3 rounded-xl border border-green-200 bg-green-50 p-3">

                              <div className="flex items-center gap-2 text-sm font-semibold text-green-700">

                                <CheckCircle2 size={18} />

                                Location selected successfully

                              </div>

                              <div className="grid grid-cols-2 gap-2">

                                <div className="min-w-0 rounded-lg bg-white p-3">

                                  <p className="text-xs text-slate-500">
                                    Latitude
                                  </p>

                                  <p className="break-all text-sm font-semibold text-slate-800">
                                    {latitude.toFixed(7)}
                                  </p>

                                </div>

                                <div className="min-w-0 rounded-lg bg-white p-3">

                                  <p className="text-xs text-slate-500">
                                    Longitude
                                  </p>

                                  <p className="break-all text-sm font-semibold text-slate-800">
                                    {longitude.toFixed(7)}
                                  </p>

                                </div>

                              </div>

                              <div className="flex flex-wrap items-center justify-between gap-3">

                                <a
                                  href={`https://www.google.com/maps?q=${latitude},${longitude}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                                >
                                  <MapPin size={15} />

                                  View on Google Maps
                                </a>

                                <button
                                  type="button"
                                  onClick={handleRemoveLocation}
                                  disabled={isBookingPending}
                                  className="inline-flex items-center gap-1 text-xs font-semibold text-red-600"
                                >
                                  <X size={15} />

                                  Remove
                                </button>

                              </div>

                            </div>
                          )}

                      </div>
                    </div>

                    {/* ========================= */}
                    {/* DURATION */}
                    {/* ========================= */}

                    <div>

                      <label className="mb-2 block text-sm font-medium text-slate-700">

                        Duration *

                      </label>

                      <select
                        required
                        value={durationMinutes}
                        onChange={(e) =>
                          setDurationMinutes(
                            e.target.value
                          )
                        }
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      >

                        <option value="60">
                          1 Hour
                        </option>

                        <option value="120">
                          2 Hours
                        </option>

                        <option value="180">
                          3 Hours
                        </option>

                        <option value="240">
                          4 Hours
                        </option>

                        <option value="300">
                          5 Hours
                        </option>

                        <option value="360">
                          6 Hours
                        </option>

                      </select>

                    </div>

                    {/* ========================= */}
                    {/* MEETING LOCATION */}
                    {/* ========================= */}

                    <div>

                      <label className="mb-2 block text-sm font-medium text-slate-700">

                        Meeting Location *

                      </label>

                      <input
                        type="text"
                        required
                        maxLength={255}
                        value={meetingLocation}
                        onChange={(e) =>
                          setMeetingLocation(
                            e.target.value
                          )
                        }
                        placeholder="Enter meeting location"
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />

                    </div>

                    {/* ========================= */}
                    {/* CUSTOMER NOTE */}
                    {/* ========================= */}

                    <div>

                      <label className="mb-2 block text-sm font-medium text-slate-700">

                        Additional Note

                      </label>

                      <textarea
                        rows={3}
                        maxLength={1000}
                        value={customerNote}
                        onChange={(e) =>
                          setCustomerNote(e.target.value)
                        }
                        placeholder="Write something about your booking..."
                        className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />

                    </div>

                    {/* ========================= */}
                    {/* ESTIMATED AMOUNT */}
                    {/* ========================= */}

                    <div className="rounded-xl bg-blue-50 p-4">

                      <div className="flex items-center gap-2 text-sm text-slate-500">

                        <IndianRupee size={16} />

                        Estimated Booking Amount

                      </div>

                      <p className="mt-1 text-2xl font-bold text-blue-700">

                        ₹{formatPrice(estimatedAmount)}

                      </p>

                      <p className="mt-1 text-xs text-slate-500">

                        {Number(durationMinutes) / 60}{" "}
                        hour(s) × ₹
                        {formatPrice(companion.hourlyRate)}
                        /hour

                      </p>

                    </div>

                    {/* ========================= */}
                    {/* SUBMIT BUTTONS */}
                    {/* ========================= */}

                    <div className="flex gap-3">

                      <button
                        type="button"
                        disabled={isBookingPending}
                        onClick={() => {
                          setShowBookingForm(false);
                        }}
                        className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
                      >

                        Cancel

                      </button>

                      <button
                        type="submit"
                        disabled={isBookingPending || showMap}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >

                        {isBookingPending ? (

                          <>

                            <Loader2
                              size={17}
                              className="animate-spin"
                            />

                            Booking...

                          </>

                        ) : (

                          <>

                            <CalendarDays size={17} />

                            Confirm Booking

                          </>

                        )}

                      </button>

                    </div>

                  </form>

                )}

                <p className="mt-3 text-center text-xs text-slate-400">

                  For friendly, consensual, non-sexual
                  companionship.

                </p>

              </div>

            </div>

          </div>

          {/* ================================= */}
          {/* ADDITIONAL DETAILS */}
          {/* ================================= */}

          <div className="border-t border-slate-100 p-5 sm:p-8">

            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">

              {/* ============================= */}
              {/* LANGUAGES */}
              {/* ============================= */}

              <div>

                <div className="flex items-center gap-2">

                  <Languages
                    className="text-blue-600"
                    size={20}
                  />

                  <h2 className="text-lg font-bold text-slate-900">

                    Languages

                  </h2>

                </div>

                <div className="mt-4 flex flex-wrap gap-2">

                  {languages.length > 0 ? (

                    languages.map((language) => (

                      <span
                        key={language}
                        className="rounded-lg bg-slate-100 px-4 py-2 text-sm text-slate-700"
                      >

                        {language}

                      </span>

                    ))

                  ) : (

                    <p className="text-sm text-slate-500">

                      No languages added.

                    </p>

                  )}

                </div>

              </div>

              {/* ============================= */}
              {/* INTERESTS */}
              {/* ============================= */}

              <div>

                <div className="flex items-center gap-2">

                  <Star
                    className="text-blue-600"
                    size={20}
                  />

                  <h2 className="text-lg font-bold text-slate-900">

                    Interests

                  </h2>

                </div>

                <div className="mt-4 flex flex-wrap gap-2">

                  {interests.length > 0 ? (

                    interests.map((interest) => (

                      <span
                        key={interest}
                        className="rounded-lg bg-slate-100 px-4 py-2 text-sm text-slate-700"
                      >

                        {interest}

                      </span>

                    ))

                  ) : (

                    <p className="text-sm text-slate-500">

                      No interests added.

                    </p>

                  )}

                </div>

              </div>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}