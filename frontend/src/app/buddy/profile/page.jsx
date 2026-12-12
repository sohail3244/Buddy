"use client";

import Link from "next/link";
import {
  UserRound,
  Mail,
  Phone,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  CalendarDays,
  MapPin,
  Heart,
  Settings,
  LockKeyhole,
  ChevronRight,
  BadgeCheck,
  Loader2,
  RefreshCw,
  ArrowRight,
  Clock3,
  Eye,
  Pencil,
  IndianRupee,
  Languages,
  Sparkles,
  AlertCircle,
  LogOut,
  Crown,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { useMyCompanionProfile } from "@/hooks/useCompanion";
import { useRouter } from "next/navigation";

// ============================================
// HELPERS
// ============================================

const formatDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const formatDateTime = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

// ============================================
// IMAGE HELPERS
// ============================================

const getImageUrl = (image) => {
  if (!image) return "";

  if (typeof image === "string") {
    return image;
  }

  return (
    image.url ||
    image.secure_url ||
    image.imageUrl ||
    ""
  );
};

// Supports common API response shapes.

const getCompanionProfile = (response) => {
  if (!response) return null;

  const sources = [
    response?.data,
    response?.data?.data,
    response,
    response?.user,
    response?.data?.user,
  ];

  for (const source of sources) {
    if (!source || typeof source !== "object") continue;

    if (
      Object.prototype.hasOwnProperty.call(
        source,
        "companionProfile"
      )
    ) {
      return source.companionProfile;
    }

    if (
      Object.prototype.hasOwnProperty.call(
        source,
        "profile"
      )
    ) {
      return source.profile;
    }
  }

  // Support direct companion profile response

  const data = response?.data;

  if (
    data &&
    typeof data === "object" &&
    data.success === undefined &&
    data.user === undefined
  ) {
    return data;
  }

  return null;
};

const STATUS_CONFIG = {
  DRAFT: {
    label: "Draft",
    className: "bg-amber-50 text-amber-700",
  },
  PENDING: {
    label: "Under Review",
    className: "bg-blue-50 text-blue-700",
  },
  APPROVED: {
    label: "Approved",
    className: "bg-emerald-50 text-emerald-700",
  },
  REJECTED: {
    label: "Rejected",
    className: "bg-red-50 text-red-700",
  },
  SUSPENDED: {
    label: "Suspended",
    className: "bg-slate-100 text-slate-700",
  },
};

const ACTIVITY_LABELS = {
  COFFEE: "Coffee",
  MOVIE: "Movies",
  SHOPPING: "Shopping",
  DINING: "Dining",
  EVENTS: "Events",
  TRAVEL: "Travel",
  WALKING: "Walking",
  OTHER: "Other",
};

// ============================================
// REUSABLE COMPONENTS
// ============================================

function VerificationItem({ label, verified }) {
  return (
    <div className="flex items-center justify-between gap-3">

      <div className="flex items-center gap-3">

        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${
            verified
              ? "bg-emerald-50 text-emerald-600"
              : "bg-amber-50 text-amber-600"
          }`}
        >

          {verified ? (
            <CheckCircle2 size={19} />
          ) : (
            <XCircle size={19} />
          )}

        </div>

        <span className="text-sm font-semibold text-slate-700">
          {label}
        </span>

      </div>

      <span
        className={`rounded-full px-3 py-1 text-xs font-semibold ${
          verified
            ? "bg-emerald-50 text-emerald-700"
            : "bg-amber-50 text-amber-700"
        }`}
      >
        {verified ? "Verified" : "Pending"}
      </span>

    </div>
  );
}

function CompanionStatusBadge({ status }) {
  const config =
    STATUS_CONFIG[status] || STATUS_CONFIG.DRAFT;

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-bold ${config.className}`}
    >
      {config.label}
    </span>
  );
}

// ============================================
// COMPANION PROFILE SECTION
// ============================================

function CompanionProfileSection({
  profile,
  isLoading,
  isError,
  refetch,
}) {
  if (isLoading) {
    return (
      <section className="flex min-h-48 items-center justify-center rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="flex flex-col items-center gap-3">

          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />

          <p className="text-sm text-slate-500">
            Loading companion profile...
          </p>

        </div>

      </section>
    );
  }

  if (isError) {
    return (
      <section className="rounded-2xl border border-red-100 bg-white p-6 shadow-sm">

        <div className="flex items-start gap-3">

          <AlertCircle
            className="mt-0.5 text-red-600"
            size={22}
          />

          <div className="flex-1">

            <h3 className="font-bold text-slate-900">
              Unable to load companion profile
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Please try again to load your companion profile.
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <RefreshCw size={15} />
              Try Again
            </button>

          </div>

        </div>

      </section>
    );
  }

  // No companion profile exists.

  if (!profile) {
    return (
      <section className="relative overflow-hidden rounded-2xl bg-linear-to-br from-blue-600 to-indigo-700 p-6 text-white shadow-lg shadow-blue-600/15 lg:col-span-2">

        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />

        <div className="relative">

          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-white/15">
            <Heart size={24} />
          </div>

          <h3 className="text-xl font-bold">
            Become a Buddy Companion
          </h3>

          <p className="mt-2 max-w-lg text-sm leading-6 text-blue-100">
            Create your companion profile, showcase your interests
            and activities, and connect with people for safe,
            consensual, non-sexual companionship.
          </p>

          <Link
            href="/buddy/companion-profile"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-blue-700 transition hover:bg-blue-50"
          >
            Create Companion Profile
            <ArrowRight size={17} />
          </Link>

        </div>

      </section>
    );
  }

  const status = profile.status || "DRAFT";

  const canEdit = ["DRAFT", "REJECTED"].includes(status);

  const activities = Array.isArray(profile.activities)
    ? profile.activities
    : [];

  const languages = Array.isArray(profile.languages)
    ? profile.languages
    : [];

  const interests = Array.isArray(profile.interests)
    ? profile.interests
    : [];

  const gallery = Array.isArray(profile.gallery)
    ? profile.gallery
    : [];

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-2">

      {/* Section Header */}

      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:p-6">

        <div>

          <div className="flex items-center gap-2">

            <Heart size={21} className="text-blue-600" />

            <h3 className="text-lg font-bold text-slate-900">
              My Companion Profile
            </h3>

          </div>

          <p className="mt-1 text-sm text-slate-500">
            Your existing Buddy companion profile.
          </p>

        </div>

        <CompanionStatusBadge status={status} />

      </div>

      {/* Profile Details */}

      <div className="p-5 sm:p-6">

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">

          <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">

            {profile.profilePhoto ? (

              <img
                src={profile.profilePhoto}
                alt={profile.displayName || "Companion"}
                className="h-full w-full object-cover"
              />

            ) : (

              <div className="flex h-full items-center justify-center text-slate-400">
                <UserRound size={35} />
              </div>

            )}

          </div>

          <div className="min-w-0 flex-1">

            <h4 className="text-xl font-bold text-slate-900">
              {profile.displayName || "Companion"}
            </h4>

            <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">

              <MapPin size={15} />

              {[profile.city, profile.state]
                .filter(Boolean)
                .join(", ") || "Location not provided"}

            </p>

            {profile.hourlyRate !== undefined &&
              profile.hourlyRate !== null && (

                <p className="mt-2 flex items-center gap-1 text-sm font-bold text-blue-600">

                  <IndianRupee size={15} />

                  {Number(profile.hourlyRate).toLocaleString(
                    "en-IN"
                  )}

                  <span className="font-normal text-slate-400">
                    / hour
                  </span>

                </p>

              )}

          </div>

        </div>

        {/* Bio */}

        {profile.bio && (

          <div className="mt-6">

            <h4 className="text-sm font-bold text-slate-800">
              About Me
            </h4>

            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
              {profile.bio}
            </p>

          </div>

        )}

        {/* Languages */}

        {languages.length > 0 && (

          <div className="mt-5">

            <h4 className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-800">

              <Languages
                size={16}
                className="text-blue-600"
              />

              Languages

            </h4>

            <div className="flex flex-wrap gap-2">

              {languages.map((item, index) => (

                <span
                  key={`${item}-${index}`}
                  className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700"
                >
                  {item}
                </span>

              ))}

            </div>

          </div>

        )}

        {/* Interests */}

        {interests.length > 0 && (

          <div className="mt-5">

            <h4 className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-800">

              <Heart
                size={16}
                className="text-pink-600"
              />

              Interests

            </h4>

            <div className="flex flex-wrap gap-2">

              {interests.map((item, index) => (

                <span
                  key={`${item}-${index}`}
                  className="rounded-full bg-pink-50 px-3 py-1.5 text-xs font-semibold text-pink-700"
                >
                  {item}
                </span>

              ))}

            </div>

          </div>

        )}

        {/* Activities */}

        {activities.length > 0 && (

          <div className="mt-5">

            <h4 className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-800">

              <Sparkles
                size={16}
                className="text-emerald-600"
              />

              Activities

            </h4>

            <div className="flex flex-wrap gap-2">

              {activities.map((item, index) => (

                <span
                  key={`${item}-${index}`}
                  className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700"
                >
                  {ACTIVITY_LABELS[item] || item}
                </span>

              ))}

            </div>

          </div>

        )}

        {/* Gallery */}

        {gallery.length > 0 && (

          <div className="mt-5">

            <h4 className="mb-3 text-sm font-bold text-slate-800">
              Gallery
            </h4>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">

              {gallery.map((image, index) => (

                <img
                  key={`${image}-${index}`}
                  src={image}
                  alt={`Companion gallery ${index + 1}`}
                  className="h-24 w-full rounded-xl border border-slate-100 object-cover"
                />

              ))}

            </div>

          </div>

        )}

        {/* Rejection Reason */}

        {status === "REJECTED" &&
          profile.rejectionReason && (

            <div className="mt-5 rounded-xl border border-red-100 bg-red-50 p-4">

              <h4 className="text-sm font-bold text-red-800">
                Rejection Reason
              </h4>

              <p className="mt-1 text-sm text-red-700">
                {profile.rejectionReason}
              </p>

            </div>

          )}

        {/* Status Messages */}

        {status === "PENDING" && (

          <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-4">

            <p className="text-sm font-semibold text-blue-800">
              Your companion profile is waiting for admin approval.
            </p>

          </div>

        )}

        {status === "APPROVED" && (

          <div className="mt-5 rounded-xl border border-emerald-100 bg-emerald-50 p-4">

            <p className="text-sm font-semibold text-emerald-800">
              Your companion profile has been approved.
            </p>

          </div>

        )}

        {status === "SUSPENDED" && (

          <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">

            <p className="text-sm font-semibold text-slate-700">
              Your companion profile is currently suspended.
            </p>

          </div>

        )}

        {/* Actions */}

        <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row">

          <Link
            href="/buddy/companion-profile"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Eye size={17} />
            View Profile
          </Link>

          {canEdit && (

            <Link
              href="/buddy/companion-profile"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
            >
              <Pencil size={17} />
              Edit Profile
            </Link>

          )}

        </div>

      </div>

    </section>
  );
}

// ============================================
// MAIN PROFILE PAGE
// ============================================

export default function ProfilePage() {
  const router = useRouter();

  const {
    user,
    isLoading,
    authError,
    isAuthenticated,
    refetchUser,
    logout,
    isLoggingOut,
  } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();

      router.replace("/login");
    } catch (error) {
      console.error(
        "Logout Error:",
        error.response?.data?.message || error.message
      );
    }
  };

  const hasCompanionProfile = Boolean(
    user?.companionProfile
  );

  const {
    data: companionResponse,
    isLoading: isCompanionLoading,
    isError: isCompanionError,
    refetch: refetchCompanion,
  } = useMyCompanionProfile({
    enabled: Boolean(
      isAuthenticated && hasCompanionProfile
    ),
  });

  const companionProfile = hasCompanionProfile
    ? getCompanionProfile(companionResponse) ??
      user.companionProfile
    : null;

  if (isLoading) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center bg-slate-50">

        <div className="flex flex-col items-center gap-3">

          <Loader2 className="h-9 w-9 animate-spin text-blue-600" />

          <p className="text-sm font-medium text-slate-500">
            Loading your profile...
          </p>

        </div>

      </div>
    );
  }

  if (authError || !isAuthenticated || !user) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center bg-slate-50 px-4">

        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 text-center shadow-sm">

          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <UserRound size={26} />
          </div>

          <h2 className="text-xl font-bold text-slate-900">
            Unable to Load Profile
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Please try again to load your account information.
          </p>

          <button
            type="button"
            onClick={() => refetchUser()}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <RefreshCw size={16} />
            Try Again
          </button>

        </div>

      </div>
    );
  }

  // ============================================
  // USER PROFILE IMAGE
  // ============================================

  const profileImage =
    getImageUrl(user.profilePhoto) ||
    getImageUrl(user.profileImage);

  // ============================================
  // USER GALLERY IMAGES
  // ============================================

  const galleryImages = (
    Array.isArray(user.galleryPhotos)
      ? user.galleryPhotos
      : Array.isArray(user.gallery)
        ? user.gallery
        : []
  )
    .map(getImageUrl)
    .filter(Boolean);

  // ============================================
  // USER INITIALS
  // ============================================

  const initials = (user.name || "U")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  const details = [
    {
      label: "Full Name",
      value: user.name || "Not provided",
      icon: UserRound,
    },
    {
      label: "Email Address",
      value: user.email || "Not provided",
      icon: Mail,
    },
    {
      label: "Phone Number",
      value: user.phone || "Not provided",
      icon: Phone,
    },
    {
      label: "Account Role",
      value: user.role || "CUSTOMER",
      icon: ShieldCheck,
    },
    {
      label: "Account Created",
      value: formatDate(user.createdAt),
      icon: CalendarDays,
    },
    {
      label: "Last Login",
      value: formatDateTime(user.lastLoginAt),
      icon: Clock3,
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50">

      <div className="mx-auto max-w-6xl px-4 py-6 pb-28 sm:px-6 sm:py-9 md:pb-10 lg:px-8">

        {/* Page Heading */}

        <div className="mb-7">

          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-400">

            <Link
              href="/buddy"
              className="hover:text-blue-600"
            >
              Home
            </Link>

            <ChevronRight size={14} />

            <span className="text-slate-700">
              My Profile
            </span>

          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            My Profile
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage your account and personal information.
          </p>

        </div>

        {/* Account Profile Card */}

        
<section className="mb-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">

  {/* COVER BACKGROUND */}

  <div className="relative h-32 bg-linear-to-r from-blue-700 via-blue-600 to-indigo-600 sm:h-40">

    {/* BUDDY MEMBER BADGE */}

    <div className="absolute right-4 top-4 flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-3 py-2 text-xs font-semibold text-white backdrop-blur sm:right-5 sm:top-5">

      <ShieldCheck size={15} />

      Buddy Member

    </div>

  </div>

  {/* PROFILE CONTENT */}

  <div className="relative px-5 pb-6 sm:px-8">

    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

      {/* PROFILE PHOTO AND USER DETAILS */}

      <div className="flex min-w-0 flex-1 flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">

        {/* USER PROFILE PHOTO */}

        <div className="relative z-10 -mt-12 flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-3xl border-4 border-white bg-blue-50 text-3xl font-bold text-blue-700 shadow-md sm:-mt-14 sm:h-28 sm:w-28">

          {profileImage ? (

            <img
              src={profileImage}
              alt={user.name || "User profile"}
              className="h-full w-full object-cover"
            />

          ) : (

            <span>{initials}</span>

          )}

        </div>

        {/* USER INFORMATION */}

        <div className="min-w-0 flex-1 sm:pt-4">

          {/* USER NAME */}

          <div className="flex flex-wrap items-center gap-2">

            <h2 className="wrap-break-word text-xl font-bold capitalize leading-tight text-slate-900 sm:text-2xl">

              {user.name || "Buddy User"}

            </h2>

            {user.emailVerified && (

              <BadgeCheck
                size={21}
                className="shrink-0 text-blue-600"
              />

            )}

          </div>

          {/* EMAIL ADDRESS */}

          <p className="mt-1.5 break-all text-sm text-slate-500">

            {user.email}

          </p>

          {/* USER ROLE AND STATUS */}

          <div className="mt-3 flex flex-wrap items-center gap-2">

            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">

              {user.role}

            </span>

            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                user.status === "ACTIVE"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >

              {user.status}

            </span>

          </div>

        </div>

      </div>

      {/* ACCOUNT STATUS */}

      <div className="flex w-full shrink-0 items-center gap-3 rounded-2xl bg-slate-50 p-4 lg:mt-4 lg:w-auto lg:min-w-42.5">

        <ShieldCheck
          size={24}
          className={`shrink-0 ${
            user.status === "ACTIVE"
              ? "text-emerald-600"
              : "text-amber-600"
          }`}
        />

        <div className="min-w-0">

          <p className="text-xs text-slate-500">

            Account Status

          </p>

          <p className="mt-0.5 wrap-break-word text-sm font-bold text-slate-900">

            {user.status === "ACTIVE"
              ? "Active"
              : user.status}

          </p>

        </div>

      </div>

    </div>

  </div>

</section>


        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

          {/* Personal Details */}

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-2">

            <div className="mb-6 flex items-center justify-between">

              <div>

                <h3 className="text-lg font-bold text-slate-900">
                  Account Information
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Your registered account details.
                </p>

              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">

                <UserRound size={21} />

              </div>

            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

              {details.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.label}
                    className="flex min-w-0 items-center gap-3"
                  >

                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-500">

                      <Icon size={19} />

                    </div>

                    <div className="min-w-0">

                      <p className="text-xs text-slate-400">
                        {item.label}
                      </p>

                      <p className="mt-1 wrap-break-word text-sm font-semibold text-slate-800">
                        {item.value}
                      </p>

                    </div>

                  </div>
                );
              })}

            </div>

          </section>

          {/* Verification */}

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

            <h3 className="text-lg font-bold text-slate-900">
              Verification
            </h3>

            <p className="mb-6 mt-1 text-sm text-slate-500">
              Your account verification status.
            </p>

            <div className="space-y-5">

              <VerificationItem
                label="Email Address"
                verified={user.emailVerified}
              />

              <VerificationItem
                label="Phone Number"
                verified={user.phoneVerified}
              />

            </div>

            <div className="mt-6 rounded-xl bg-blue-50 p-4">

              <div className="flex items-start gap-2">

                <ShieldCheck
                  size={19}
                  className="mt-0.5 shrink-0 text-blue-600"
                />

                <p className="text-xs leading-5 text-blue-800">
                  Keep your account information accurate and
                  your contact details verified.
                </p>

              </div>

            </div>

          </section>

          {/* ============================================ */}
          {/* USER GALLERY SECTION */}
          {/* ============================================ */}

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-3">

            <div className="mb-5 flex items-center justify-between gap-3">

              <div>

                <h3 className="text-lg font-bold text-slate-900">
                  My Gallery
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Your uploaded gallery photos.
                </p>

              </div>

              <span className="shrink-0 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">

                {galleryImages.length} Photos

              </span>

            </div>

            {galleryImages.length > 0 ? (

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">

                {galleryImages.map((image, index) => (

                  <div
                    key={`${image}-${index}`}
                    className="group aspect-square min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
                  >

                    <img
                      src={image}
                      alt={`Gallery photo ${index + 1}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />

                  </div>

                ))}

              </div>

            ) : (

              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center">

                <UserRound
                  size={30}
                  className="mx-auto mb-3 text-slate-400"
                />

                <p className="text-sm font-semibold text-slate-600">
                  No gallery photos
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Your uploaded photos will appear here.
                </p>

              </div>

            )}

          </section>

          {/* Companion Profile */}

          <CompanionProfileSection
            profile={companionProfile}
            isLoading={isCompanionLoading}
            isError={isCompanionError}
            refetch={refetchCompanion}
          />

          {/* Settings */}

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="border-b border-slate-100 px-5 py-4">

              <h3 className="font-bold text-slate-900">
                Account Settings
              </h3>

            </div>

            <Link
              href="/buddy/my-subscription"
              className="flex items-center justify-between px-5 py-4 transition hover:bg-slate-50"
            >

              <div className="flex items-center gap-3">

                <Crown
                  size={19}
                  className="text-slate-500"
                />

                <span className="text-sm font-medium text-slate-700">
                  My Subscription
                </span>

              </div>

              <ChevronRight
                size={18}
                className="text-slate-400"
              />

            </Link>

            <Link
              href="/buddy/settings"
              className="flex items-center justify-between border-t border-slate-100 px-5 py-4 transition hover:bg-slate-50"
            >

              <div className="flex items-center gap-3">

                <LockKeyhole
                  size={19}
                  className="text-slate-500"
                />

                <span className="text-sm font-medium text-slate-700">
                  Password & Security
                </span>

              </div>

              <ChevronRight
                size={18}
                className="text-slate-400"
              />

            </Link>

          </section>

        </div>

        {/* Privacy Notice */}

        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-4">

          <ShieldCheck
            size={21}
            className="mt-0.5 shrink-0 text-blue-600"
          />

          <div>

            <h4 className="text-sm font-bold text-slate-900">
              Your Privacy Matters
            </h4>

            <p className="mt-1 text-xs leading-5 text-slate-600">
              Your personal information is protected. Buddy is
              designed for safe, consensual and strictly non-sexual
              companionship.
            </p>

          </div>

        </div>

        {/* Logout Section */}

        <section className="mt-6 overflow-hidden rounded-2xl border border-red-100 bg-white shadow-sm">

          <div className="p-5 sm:p-6">

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

              <div>

                <h3 className="font-bold text-slate-900">
                  Sign Out
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Logout from your Buddy account on this device.
                </p>

              </div>

              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-6 py-3 text-sm font-bold text-red-600 transition hover:border-red-300 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >

                {isLoggingOut ? (

                  <>
                    <Loader2
                      size={18}
                      className="animate-spin"
                    />
                    Logging Out...
                  </>

                ) : (

                  <>
                    <LogOut size={18} />
                    Logout
                  </>

                )}

              </button>

            </div>

          </div>

        </section>

      </div>

    </main>
  );
}