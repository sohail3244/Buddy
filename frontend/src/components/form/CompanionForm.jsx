"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import {
  useCreateCompanionProfile,
  useUpdateCompanionProfile,
  useSubmitCompanionProfile,
  useMyCompanionProfile,
  useUploadCompanionImages,
} from "@/hooks/useCompanion";

import {
  UserRound,
  Camera,
  ImagePlus,
  MapPin,
  Languages,
  Heart,
  IndianRupee,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  X,
  Loader2,
  Sparkles,
  ShieldCheck,
  Coffee,
  Film,
  ShoppingBag,
  Utensils,
  CalendarDays,
  Pencil,
  Eye,
  Clock,
  AlertCircle,
  Save,
  RefreshCw,
} from "lucide-react";

// ============================================
// CONSTANTS
// ============================================

const ACTIVITY_OPTIONS = [
  { value: "COFFEE", label: "Coffee", icon: Coffee },
  { value: "MOVIE", label: "Movies", icon: Film },
  { value: "SHOPPING", label: "Shopping", icon: ShoppingBag },
  { value: "DINING", label: "Dining", icon: Utensils },
  { value: "EVENTS", label: "Events", icon: CalendarDays },
  { value: "TRAVEL", label: "Travel", icon: MapPin },
  { value: "WALKING", label: "Walking", icon: UserRound },
  { value: "OTHER", label: "Other", icon: Sparkles },
];

const GENDER_OPTIONS = [
  { value: "MALE", label: "Male" },
  { value: "FEMALE", label: "Female" },
  { value: "OTHER", label: "Other" },
  {
    value: "PREFER_NOT_TO_SAY",
    label: "Prefer not to say",
  },
];

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_GALLERY_IMAGES = 5;

const DEFAULT_FORM = {
  displayName: "",
  bio: "",
  gender: "MALE",
  profilePhoto: "",
  gallery: [],
  languages: ["Hindi", "English"],
  interests: [],
  activities: [],
  state: "",
  city: "",
  hourlyRate: "500",
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-50";

const labelClass =
  "mb-2 block text-sm font-semibold text-slate-700";

// ============================================
// HELPERS
// ============================================

const getProfileFromResponse = (response) => {
  if (!response) return null;

  const data = response?.data;

  return (
    data?.profile ||
    data?.companionProfile ||
    data?.data?.profile ||
    data?.data?.companionProfile ||
    response?.profile ||
    response?.companionProfile ||
    (data && !data.user ? data : null)
  );
};

const normalizeProfile = (profile) => ({
  displayName: profile?.displayName || "",
  bio: profile?.bio || "",
  gender: profile?.gender || "MALE",
  profilePhoto: profile?.profilePhoto || "",
  gallery: Array.isArray(profile?.gallery) ? profile.gallery : [],
  languages: Array.isArray(profile?.languages)
    ? profile.languages
    : [],
  interests: Array.isArray(profile?.interests)
    ? profile.interests
    : [],
  activities: Array.isArray(profile?.activities)
    ? profile.activities
    : [],
  state: profile?.state || "",
  city: profile?.city || "",
  hourlyRate:
    profile?.hourlyRate !== undefined &&
    profile?.hourlyRate !== null
      ? String(profile.hourlyRate)
      : "500",
});

const getErrorMessage = (error, fallback) => {
  return error?.response?.data?.message || error?.message || fallback;
};

const validateImageFiles = (files) => {
  const invalidFile = files.find((file) => {
    return (
      !file.type.startsWith("image/") ||
      file.size > MAX_FILE_SIZE
    );
  });

  if (invalidFile) {
    return "Please select valid image files smaller than 5 MB.";
  }

  return null;
};

// ============================================
// REUSABLE COMPONENTS
// ============================================

function SectionHeading({
  icon: Icon,
  title,
  description,
  color = "blue",
}) {
  const colorClasses = {
    blue: "bg-blue-50 text-blue-600",
    purple: "bg-purple-50 text-purple-600",
    emerald: "bg-emerald-50 text-emerald-600",
    pink: "bg-pink-50 text-pink-600",
    orange: "bg-orange-50 text-orange-600",
    amber: "bg-amber-50 text-amber-600",
  };

  return (
    <div className="mb-6 flex items-center gap-3">
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${colorClasses[color]}`}
      >
        <Icon size={21} />
      </div>

      <div>
        <h2 className="font-bold text-slate-900">{title}</h2>
        <p className="text-xs text-slate-500">{description}</p>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const statusStyles = {
    DRAFT: "bg-amber-50 text-amber-700",
    PENDING: "bg-blue-50 text-blue-700",
    APPROVED: "bg-emerald-50 text-emerald-700",
    REJECTED: "bg-red-50 text-red-700",
    SUSPENDED: "bg-slate-100 text-slate-700",
  };

  const labels = {
    DRAFT: "Draft",
    PENDING: "Under Review",
    APPROVED: "Approved",
    REJECTED: "Rejected",
    SUSPENDED: "Suspended",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
        statusStyles[status] || statusStyles.DRAFT
      }`}
    >
      {status === "PENDING" ? (
        <Clock size={13} />
      ) : (
        <CheckCircle2 size={13} />
      )}

      {labels[status] || status || "Draft"}
    </span>
  );
}

// ============================================
// MAIN COMPONENT
// ============================================

export default function CompanionForm() {
  const router = useRouter();

  // React Query hooks
  const {
    data: profileResponse,
    isLoading: isProfileLoading,
    isError: isProfileError,
    refetch: refetchProfile,
  } = useMyCompanionProfile();

  const createProfile = useCreateCompanionProfile();
  const updateProfile = useUpdateCompanionProfile();
  const submitProfile = useSubmitCompanionProfile();
  const uploadImages = useUploadCompanionImages();

  // Form state
  const [formData, setFormData] = useState(DEFAULT_FORM);

  const [languageInput, setLanguageInput] = useState("");
  const [interestInput, setInterestInput] = useState("");

  // UI state
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  // Saved profile state
  const [profileStatus, setProfileStatus] = useState(null);
  const [hasExistingProfile, setHasExistingProfile] = useState(false);

  const isSaving =
    createProfile.isPending || updateProfile.isPending;

  const isSubmitting = submitProfile.isPending;
  const isUploading = uploadImages.isPending;

  const isBusy = isSaving || isSubmitting || isUploading;

  // ============================================
  // LOAD EXISTING PROFILE
  // ============================================

  useEffect(() => {
    if (isProfileLoading || isInitialized) return;

    const profile = getProfileFromResponse(profileResponse);

    if (profile) {
      const status = profile.status || "DRAFT";

      setFormData(normalizeProfile(profile));
      setProfileStatus(status);
      setHasExistingProfile(true);

      if (["DRAFT", "REJECTED"].includes(status)) {
        setShowPreview(false);
      } else {
        setShowPreview(true);
      }
    } else {
      setFormData(DEFAULT_FORM);
      setProfileStatus(null);
      setHasExistingProfile(false);
    }

    setIsInitialized(true);
  }, [profileResponse, isProfileLoading, isInitialized]);

  // ============================================
  // FIELD HANDLERS
  // ============================================

  const updateField = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  const addItem = (field, value) => {
    const trimmedValue = value.trim();

    if (!trimmedValue) return;

    const exists = formData[field].some(
      (item) =>
        item.toLowerCase() === trimmedValue.toLowerCase()
    );

    if (exists) return;

    updateField(field, [...formData[field], trimmedValue]);
  };

  const removeItem = (field, index) => {
    updateField(
      field,
      formData[field].filter((_, i) => i !== index)
    );
  };

  const toggleActivity = (activity) => {
    const exists = formData.activities.includes(activity);

    updateField(
      "activities",
      exists
        ? formData.activities.filter(
            (item) => item !== activity
          )
        : [...formData.activities, activity]
    );
  };

  // ============================================
  // IMAGE UPLOAD HANDLERS
  // ============================================

  const handleProfilePhotoUpload = async (event) => {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    const validationError = validateImageFiles([file]);

    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    setSuccess("");

    try {
      const response = await uploadImages.mutateAsync([file]);

      const uploadedImage = response?.data?.images?.[0];

      if (!uploadedImage?.url) {
        throw new Error("Image URL was not returned.");
      }

      updateField("profilePhoto", uploadedImage.url);

      setSuccess("Profile photo uploaded successfully.");
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Unable to upload profile photo."
        )
      );
    }
  };

  const handleGalleryUpload = async (event) => {
    const files = Array.from(event.target.files || []);

    event.target.value = "";

    if (!files.length) return;

    const remainingSlots =
      MAX_GALLERY_IMAGES - formData.gallery.length;

    if (remainingSlots <= 0) {
      setError("Maximum 5 gallery images are allowed.");
      return;
    }

    if (files.length > remainingSlots) {
      setError(
        `You can upload only ${remainingSlots} more image(s).`
      );
      return;
    }

    const validationError = validateImageFiles(files);

    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    setSuccess("");

    try {
      const response = await uploadImages.mutateAsync(files);

      const uploadedImages = response?.data?.images || [];

      const uploadedUrls = uploadedImages
        .map((image) => image.url)
        .filter(Boolean);

      if (uploadedUrls.length !== files.length) {
        throw new Error("Some images could not be uploaded.");
      }

      updateField("gallery", [
        ...formData.gallery,
        ...uploadedUrls,
      ]);

      setSuccess("Gallery images uploaded successfully.");
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Unable to upload gallery images."
        )
      );
    }
  };

  const removeProfilePhoto = () => {
    updateField("profilePhoto", "");
  };

  const removeGalleryImage = (index) => {
    removeItem("gallery", index);
  };

  // ============================================
  // VALIDATION
  // ============================================

  const validateForm = () => {
    if (!formData.displayName.trim()) {
      setError("Display name is required.");
      return false;
    }

    if (formData.bio.trim().length < 30) {
      setError("Bio must contain at least 30 characters.");
      return false;
    }

    if (formData.bio.length > 500) {
      setError("Bio cannot exceed 500 characters.");
      return false;
    }

    if (!formData.profilePhoto.trim()) {
      setError("Please upload a profile photo.");
      return false;
    }

    if (formData.activities.length === 0) {
      setError("Please select at least one activity.");
      return false;
    }

    if (!formData.languages.length) {
      setError("Please add at least one language.");
      return false;
    }

    if (!formData.interests.length) {
      setError("Please add at least one interest.");
      return false;
    }

    if (!formData.city.trim() || !formData.state.trim()) {
      setError("Please enter your city and state.");
      return false;
    }

    if (
      !Number.isFinite(Number(formData.hourlyRate)) ||
      Number(formData.hourlyRate) <= 0
    ) {
      setError("Please enter a valid hourly rate.");
      return false;
    }

    return true;
  };

  // ============================================
  // CREATE / UPDATE DRAFT
  // ============================================

  const handleSaveDraft = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!validateForm()) return;

    if (
      profileStatus &&
      !["DRAFT", "REJECTED"].includes(profileStatus)
    ) {
      setError(
        "This profile cannot be edited in its current status."
      );
      return;
    }

    const payload = {
      displayName: formData.displayName.trim(),
      bio: formData.bio.trim(),
      gender: formData.gender,
      profilePhoto: formData.profilePhoto,
      gallery: formData.gallery,
      languages: formData.languages,
      interests: formData.interests,
      activities: formData.activities,
      state: formData.state.trim(),
      city: formData.city.trim(),
      hourlyRate: Number(formData.hourlyRate),
    };

    try {
      let response;

      if (hasExistingProfile) {
        response = await updateProfile.mutateAsync(payload);
      } else {
        response = await createProfile.mutateAsync(payload);
      }

      const saved = getProfileFromResponse(response);

      if (saved?.status) {
        setProfileStatus(saved.status);
      } else {
        setProfileStatus("DRAFT");
      }

      setHasExistingProfile(true);
      setSuccess("Your profile has been saved as a draft.");
      setShowPreview(true);
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Unable to save your draft. Please try again."
        )
      );
    }
  };

  // ============================================
  // FINAL SUBMIT FOR APPROVAL
  // ============================================

  const handleFinalSubmit = async () => {
    setError("");
    setSuccess("");

    if (!hasExistingProfile) {
      setError("Please save your profile as a draft first.");
      return;
    }

    if (!["DRAFT", "REJECTED"].includes(profileStatus)) {
      setError(
        "Your profile cannot be submitted in its current status."
      );
      return;
    }

    try {
      const response = await submitProfile.mutateAsync();

      setProfileStatus("PENDING");

      setSuccess(
        response?.message ||
          "Your profile has been submitted for admin approval."
      );

      await refetchProfile();
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Unable to submit your profile. Please try again."
        )
      );
    }
  };

  // ============================================
  // PREVIEW DATA
  // ============================================

  const previewData = useMemo(
    () => ({
      ...formData,
      displayName: formData.displayName || "Your Name",
      hourlyRate: Number(formData.hourlyRate || 0),
    }),
    [formData]
  );

  // ============================================
  // LOADING
  // ============================================

  if (isProfileLoading || !isInitialized) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-9 w-9 animate-spin text-blue-600" />
          <p className="text-sm font-medium text-slate-500">
            Loading companion profile...
          </p>
        </div>
      </div>
    );
  }

  // ============================================
  // RESTRICT NON-EDITABLE STATUS
  // ============================================

  const isLocked = [
    "PENDING",
    "APPROVED",
    "SUSPENDED",
  ].includes(profileStatus);

  // ============================================
  // PROFILE PREVIEW
  // ============================================

  const renderPreview = () => (
    <section className="mt-8 space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Eye className="text-blue-600" size={22} />

            <h2 className="text-xl font-bold text-slate-900">
              Profile Preview
            </h2>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Review how your companion profile will appear.
          </p>
        </div>

        <StatusBadge status={profileStatus || "DRAFT"} />
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="relative h-32 bg-linear-to-r from-blue-600 via-blue-500 to-indigo-600 sm:h-40">
          <div className="absolute right-4 top-4 rounded-full bg-white/20 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
            Buddy Companion
          </div>
        </div>

        <div className="px-5 pb-6 sm:px-7">
          <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end">
            <img
              src={previewData.profilePhoto}
              alt={previewData.displayName}
              className="h-24 w-24 rounded-3xl border-4 border-white bg-white object-cover shadow-md sm:h-28 sm:w-28"
            />

            <div className="min-w-0 pb-1">
              <h3 className="wrap-break-word text-xl font-bold text-slate-900 sm:text-2xl">
                {previewData.displayName}
              </h3>

              <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                <MapPin size={15} />
                {previewData.city}, {previewData.state}
              </p>
            </div>

            <div className="sm:ml-auto sm:pb-2">
              <p className="text-2xl font-extrabold text-blue-600">
                ₹{previewData.hourlyRate}
                <span className="text-xs font-medium text-slate-400">
                  /hour
                </span>
              </p>
            </div>
          </div>

          <div className="mt-7">
            <h4 className="font-bold text-slate-900">
              About Me
            </h4>

            <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-600">
              {previewData.bio}
            </p>
          </div>

          <div className="mt-6">
            <h4 className="mb-3 text-sm font-bold text-slate-900">
              Gender
            </h4>

            <span className="rounded-full bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
              {GENDER_OPTIONS.find(
                (item) => item.value === previewData.gender
              )?.label || previewData.gender}
            </span>
          </div>

          <div className="mt-6">
            <h4 className="mb-3 text-sm font-bold text-slate-900">
              Languages
            </h4>

            <div className="flex flex-wrap gap-2">
              {previewData.languages.map((item, index) => (
                <span
                  key={`${item}-${index}`}
                  className="rounded-full bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <h4 className="mb-3 text-sm font-bold text-slate-900">
              Interests
            </h4>

            <div className="flex flex-wrap gap-2">
              {previewData.interests.map((item, index) => (
                <span
                  key={`${item}-${index}`}
                  className="rounded-full bg-pink-50 px-3 py-2 text-xs font-semibold text-pink-700"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <h4 className="mb-3 text-sm font-bold text-slate-900">
              Activities
            </h4>

            <div className="flex flex-wrap gap-2">
              {previewData.activities.map((item) => {
                const activity = ACTIVITY_OPTIONS.find(
                  (option) => option.value === item
                );

                return (
                  <span
                    key={item}
                    className="rounded-full bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700"
                  >
                    {activity?.label || item}
                  </span>
                );
              })}
            </div>
          </div>

          {previewData.gallery.length > 0 && (
            <div className="mt-6">
              <h4 className="mb-3 text-sm font-bold text-slate-900">
                Photo Gallery
              </h4>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {previewData.gallery.map((image, index) => (
                  <img
                    key={`${image}-${index}`}
                    src={image}
                    alt={`Gallery ${index + 1}`}
                    className="h-28 w-full rounded-xl object-cover"
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {profileStatus === "PENDING" && (
        <div className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-5">
          <Clock className="mt-0.5 shrink-0 text-blue-600" size={22} />

          <div>
            <h4 className="font-bold text-slate-900">
              Profile Under Review
            </h4>

            <p className="mt-1 text-sm leading-6 text-slate-600">
              Your companion profile has been submitted and is waiting
              for admin approval.
            </p>
          </div>
        </div>
      )}

      {profileStatus === "APPROVED" && (
        <div className="flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
          <CheckCircle2
            className="mt-0.5 shrink-0 text-emerald-600"
            size={22}
          />

          <div>
            <h4 className="font-bold text-slate-900">
              Profile Approved
            </h4>

            <p className="mt-1 text-sm text-slate-600">
              Your companion profile has been approved.
            </p>
          </div>
        </div>
      )}

      {profileStatus === "REJECTED" && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 p-5">
          <AlertCircle
            className="mt-0.5 shrink-0 text-red-600"
            size={22}
          />

          <div>
            <h4 className="font-bold text-slate-900">
              Profile Rejected
            </h4>

            <p className="mt-1 text-sm text-slate-600">
              Please review your information, make the necessary
              changes and save your profile again.
            </p>
          </div>
        </div>
      )}

      {profileStatus === "SUSPENDED" && (
        <div className="rounded-2xl border border-slate-200 bg-slate-100 p-5">
          <h4 className="font-bold text-slate-900">
            Profile Suspended
          </h4>

          <p className="mt-1 text-sm text-slate-600">
            Your companion profile is currently suspended.
            Please contact support for assistance.
          </p>
        </div>
      )}

      {!isLocked && (
        <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
          <div className="flex items-start gap-3">
            <ShieldCheck
              size={22}
              className="mt-0.5 shrink-0 text-blue-600"
            />

            <div>
              <h4 className="font-bold text-slate-900">
                Ready to submit?
              </h4>

              <p className="mt-1 text-sm leading-6 text-slate-600">
                Your profile will be sent to our admin team for
                review. Please ensure all information is correct.
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                setShowPreview(false);
                setSuccess("");
                setError("");
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <Pencil size={16} />
              Edit Profile
            </button>

            <button
              type="button"
              onClick={handleFinalSubmit}
              disabled={isSubmitting}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  Submit for Approval
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </section>
  );

  // ============================================
  // MAIN PAGE
  // ============================================

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-4xl px-4 py-6 pb-28 sm:px-6 sm:py-10 md:pb-10">

        {/* Page Heading */}
        <div className="mb-7">
          <button
            type="button"
            onClick={() => router.back()}
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600"
          >
            <ArrowLeft size={17} />
            Back
          </button>

          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
            <Sparkles size={24} />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Become a Companion
            </h1>

            {profileStatus && (
              <StatusBadge status={profileStatus} />
            )}
          </div>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Create your companion profile and let people discover
            you for meaningful, friendly and non-sexual experiences.
          </p>
        </div>

        {/* API Error / Success */}
        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
          >
            <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {isProfileError && (
          <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <p className="text-sm text-amber-800">
              Unable to load your saved profile.
            </p>

            <button
              type="button"
              onClick={() => refetchProfile()}
              className="inline-flex items-center gap-2 text-sm font-bold text-amber-800"
            >
              <RefreshCw size={15} />
              Retry
            </button>
          </div>
        )}

        {/* Preview Mode */}
        {showPreview ? (
          renderPreview()
        ) : (
          <>
            {isLocked ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
                <ShieldCheck
                  size={35}
                  className="mx-auto text-blue-600"
                />

                <h2 className="mt-3 text-lg font-bold text-slate-900">
                  Your profile is not editable
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Your profile is currently {profileStatus}.
                </p>

                <button
                  type="button"
                  onClick={() => setShowPreview(true)}
                  className="mt-5 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white"
                >
                  View Profile Preview
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSaveDraft}
                className="space-y-6"
              >
                {/* Basic Information */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                  <SectionHeading
                    icon={UserRound}
                    title="Basic Information"
                    description="Tell people a little about yourself."
                    color="blue"
                  />

                  <div className="space-y-5">
                    <div>
                      <label className={labelClass}>
                        Display Name <span className="text-red-500">*</span>
                      </label>

                      <input
                        type="text"
                        value={formData.displayName}
                        onChange={(e) =>
                          updateField("displayName", e.target.value)
                        }
                        placeholder="Enter your display name"
                        className={inputClass}
                        required
                        disabled={isBusy}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        Gender <span className="text-red-500">*</span>
                      </label>

                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {GENDER_OPTIONS.map((item) => (
                          <button
                            key={item.value}
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              updateField("gender", item.value)
                            }
                            className={`rounded-xl border px-3 py-3 text-xs font-semibold transition sm:text-sm ${
                              formData.gender === item.value
                                ? "border-blue-500 bg-blue-50 text-blue-700"
                                : "border-slate-200 text-slate-600 hover:border-blue-300"
                            }`}
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="mb-2 flex items-center justify-between">
                        <label className={labelClass}>
                          About Yourself <span className="text-red-500">*</span>
                        </label>

                        <span className="text-xs text-slate-400">
                          {formData.bio.length}/500
                        </span>
                      </div>

                      <textarea
                        value={formData.bio}
                        onChange={(e) =>
                          updateField(
                            "bio",
                            e.target.value.slice(0, 500)
                          )
                        }
                        placeholder="Tell people about your personality, hobbies and activities..."
                        rows={5}
                        maxLength={500}
                        className={`${inputClass} resize-none`}
                        required
                        disabled={isBusy}
                      />

                      <p className="mt-2 text-xs text-slate-400">
                        Minimum 30 characters.
                      </p>
                    </div>
                  </div>
                </section>

                {/* Profile Photos - ImageKit */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                  <SectionHeading
                    icon={Camera}
                    title="Profile Photos"
                    description="Upload your profile picture and gallery images."
                    color="purple"
                  />

                  <div className="space-y-6">

                    {/* Profile Photo */}
                    <div>
                      <label className={labelClass}>
                        Profile Photo <span className="text-red-500">*</span>
                      </label>

                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                        {formData.profilePhoto ? (
                          <div className="relative h-28 w-28 shrink-0">
                            <img
                              src={formData.profilePhoto}
                              alt="Profile preview"
                              className="h-28 w-28 rounded-2xl border border-slate-200 object-cover"
                            />

                            <button
                              type="button"
                              onClick={removeProfilePhoto}
                              disabled={isBusy}
                              className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-red-500 text-white shadow"
                              aria-label="Remove profile photo"
                            >
                              <X size={15} />
                            </button>
                          </div>
                        ) : (
                          <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 text-slate-400">
                            <Camera size={30} />
                          </div>
                        )}

                        <div className="flex-1">
                          <label
                            className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 ${
                              isBusy
                                ? "pointer-events-none opacity-50"
                                : ""
                            }`}
                          >
                            {isUploading ? (
                              <>
                                <Loader2
                                  size={17}
                                  className="animate-spin"
                                />
                                Uploading...
                              </>
                            ) : (
                              <>
                                <Camera size={17} />
                                {formData.profilePhoto
                                  ? "Change Photo"
                                  : "Upload Photo"}
                              </>
                            )}

                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              className="hidden"
                              onChange={handleProfilePhotoUpload}
                              disabled={isBusy}
                            />
                          </label>

                          <p className="mt-2 text-xs leading-5 text-slate-500">
                            JPG, PNG or WEBP. Maximum file size: 5 MB.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-slate-100" />

                    {/* Gallery Images */}
                    <div>
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <label className={labelClass}>
                          Gallery Images
                        </label>

                        <span className="text-xs font-medium text-slate-400">
                          {formData.gallery.length}/{MAX_GALLERY_IMAGES} images
                        </span>
                      </div>

                      <label
                        className={`flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center transition hover:border-blue-400 hover:bg-blue-50 ${
                          isBusy ||
                          formData.gallery.length >= MAX_GALLERY_IMAGES
                            ? "pointer-events-none opacity-50"
                            : ""
                        }`}
                      >
                        {isUploading ? (
                          <Loader2
                            size={26}
                            className="animate-spin text-blue-600"
                          />
                        ) : (
                          <ImagePlus
                            size={26}
                            className="text-blue-600"
                          />
                        )}

                        <span className="mt-2 text-sm font-semibold text-slate-700">
                          {isUploading
                            ? "Uploading images..."
                            : "Click to upload gallery images"}
                        </span>

                        <span className="mt-1 text-xs text-slate-400">
                          Select up to {MAX_GALLERY_IMAGES - formData.gallery.length} more image(s)
                        </span>

                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          multiple
                          className="hidden"
                          onChange={handleGalleryUpload}
                          disabled={
                            isBusy ||
                            formData.gallery.length >= MAX_GALLERY_IMAGES
                          }
                        />
                      </label>

                      {formData.gallery.length > 0 && (
                        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                          {formData.gallery.map((image, index) => (
                            <div
                              key={`${image}-${index}`}
                              className="relative"
                            >
                              <img
                                src={image}
                                alt={`Gallery ${index + 1}`}
                                className="h-28 w-full rounded-xl border border-slate-200 object-cover"
                              />

                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  removeGalleryImage(index)
                                }
                                className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white text-red-500 shadow"
                                aria-label="Remove gallery image"
                              >
                                <X size={15} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      <p className="mt-3 text-xs text-slate-400">
                        You can upload a maximum of 5 gallery images.
                        Each image must be smaller than 5 MB.
                      </p>
                    </div>
                  </div>
                </section>

                {/* Languages */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                  <SectionHeading
                    icon={Languages}
                    title="Languages"
                    description="Which languages can you speak?"
                    color="emerald"
                  />

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      value={languageInput}
                      onChange={(e) =>
                        setLanguageInput(e.target.value)
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addItem("languages", languageInput);
                          setLanguageInput("");
                        }
                      }}
                      placeholder="Enter a language"
                      className={inputClass}
                      disabled={isBusy}
                    />

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => {
                        addItem("languages", languageInput);
                        setLanguageInput("");
                      }}
                      className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                      Add Language
                    </button>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {formData.languages.map((item, index) => (
                      <span
                        key={`${item}-${index}`}
                        className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700"
                      >
                        {item}

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            removeItem("languages", index)
                          }
                          aria-label={`Remove ${item}`}
                        >
                          <X size={14} />
                        </button>
                      </span>
                    ))}
                  </div>
                </section>

                {/* Interests */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                  <SectionHeading
                    icon={Heart}
                    title="Your Interests"
                    description="Add things you enjoy doing."
                    color="pink"
                  />

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      value={interestInput}
                      onChange={(e) =>
                        setInterestInput(e.target.value)
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addItem("interests", interestInput);
                          setInterestInput("");
                        }
                      }}
                      placeholder="e.g. Travel, Music, Photography"
                      className={inputClass}
                      disabled={isBusy}
                    />

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => {
                        addItem("interests", interestInput);
                        setInterestInput("");
                      }}
                      className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                      Add Interest
                    </button>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {formData.interests.map((item, index) => (
                      <span
                        key={`${item}-${index}`}
                        className="inline-flex items-center gap-2 rounded-full bg-pink-50 px-3 py-2 text-sm font-medium text-pink-700"
                      >
                        {item}

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            removeItem("interests", index)
                          }
                          aria-label={`Remove ${item}`}
                        >
                          <X size={14} />
                        </button>
                      </span>
                    ))}
                  </div>
                </section>

                {/* Activities */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                  <SectionHeading
                    icon={Sparkles}
                    title="Activities You Offer"
                    description="Select the activities you are comfortable with."
                    color="orange"
                  />

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {ACTIVITY_OPTIONS.map((activity) => {
                      const Icon = activity.icon;

                      const selected =
                        formData.activities.includes(activity.value);

                      return (
                        <button
                          key={activity.value}
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            toggleActivity(activity.value)
                          }
                          className={`relative flex flex-col items-center gap-3 rounded-2xl border p-4 transition ${
                            selected
                              ? "border-blue-500 bg-blue-50 text-blue-700"
                              : "border-slate-200 text-slate-500 hover:border-blue-300 hover:bg-slate-50"
                          }`}
                        >
                          {selected && (
                            <CheckCircle2
                              size={17}
                              className="absolute right-2 top-2 text-blue-600"
                            />
                          )}

                          <Icon size={24} />

                          <span className="text-xs font-semibold">
                            {activity.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <p className="mt-4 text-xs text-slate-400">
                    Selected activities: {formData.activities.length}
                  </p>
                </section>

                {/* Location and Pricing */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                  <SectionHeading
                    icon={MapPin}
                    title="Location & Pricing"
                    description="Set your location and hourly rate."
                    color="amber"
                  />

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label className={labelClass}>
                        State <span className="text-red-500">*</span>
                      </label>

                      <input
                        value={formData.state}
                        onChange={(e) =>
                          updateField("state", e.target.value)
                        }
                        placeholder="e.g. Rajasthan"
                        className={inputClass}
                        required
                        disabled={isBusy}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        City <span className="text-red-500">*</span>
                      </label>

                      <input
                        value={formData.city}
                        onChange={(e) =>
                          updateField("city", e.target.value)
                        }
                        placeholder="e.g. Jaipur"
                        className={inputClass}
                        required
                        disabled={isBusy}
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className={labelClass}>
                        Hourly Rate <span className="text-red-500">*</span>
                      </label>

                      <div className="relative">
                        <IndianRupee
                          size={18}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                          type="number"
                          min="1"
                          step="1"
                          value={formData.hourlyRate}
                          onChange={(e) =>
                            updateField("hourlyRate", e.target.value)
                          }
                          placeholder="500"
                          className={`${inputClass} pl-11`}
                          required
                          disabled={isBusy}
                        />
                      </div>

                      <p className="mt-2 text-xs text-slate-400">
                        Your hourly rate will be displayed on your public companion profile.
                      </p>
                    </div>
                  </div>
                </section>

                {/* Community Guidelines */}
                <div className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-4">
                  <ShieldCheck
                    size={22}
                    className="mt-0.5 shrink-0 text-blue-600"
                  />

                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Community Guidelines
                    </h3>

                    <p className="mt-1 text-xs leading-5 text-slate-600">
                      Buddy is a strictly non-sexual companionship
                      platform. Keep your profile respectful,
                      authentic and appropriate. All submitted
                      profiles are reviewed by our admin team.
                    </p>
                  </div>
                </div>

                {/* Form Actions */}
                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                  <button
                    type="button"
                    onClick={() => router.push("/buddy")}
                    disabled={isBusy}
                    className="rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={isBusy}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isUploading ? (
                      <>
                        <Loader2
                          size={18}
                          className="animate-spin"
                        />
                        Uploading Images...
                      </>
                    ) : isSaving ? (
                      <>
                        <Loader2
                          size={18}
                          className="animate-spin"
                        />
                        Saving Draft...
                      </>
                    ) : (
                      <>
                        <Save size={18} />
                        {hasExistingProfile
                          ? "Update Draft & Preview"
                          : "Save as Draft & Preview"}
                        <ArrowRight size={18} />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </>
        )}

        {/* Draft Notice */}
        {!showPreview && profileStatus === "DRAFT" && (
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-100 bg-amber-50 p-4">
            <Clock
              size={19}
              className="mt-0.5 shrink-0 text-amber-600"
            />

            <p className="text-xs leading-5 text-amber-800">
              Your profile is saved as a draft. Complete your
              information and save it to review your preview.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}