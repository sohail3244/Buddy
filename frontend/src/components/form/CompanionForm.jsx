
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
} from "lucide-react";
import apiClient from "@/lib/apiClient";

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

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-50";

const labelClass =
  "mb-2 block text-sm font-semibold text-slate-700";

export default function CompanionProfilePage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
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
  });

  const [galleryInput, setGalleryInput] = useState("");
  const [languageInput, setLanguageInput] = useState("");
  const [interestInput, setInterestInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const updateField = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const addItem = (field, value) => {
    const trimmedValue = value.trim();

    if (!trimmedValue) return;

    const exists = formData[field].some(
      (item) => item.toLowerCase() === trimmedValue.toLowerCase()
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
        ? formData.activities.filter((item) => item !== activity)
        : [...formData.activities, activity]
    );
  };

  const addGalleryImage = () => {
    const url = galleryInput.trim();

    if (!url) return;

    try {
      new URL(url);
    } catch {
      setError("Please enter a valid gallery image URL.");
      return;
    }

    addItem("gallery", url);
    setGalleryInput("");
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (formData.bio.trim().length < 30) {
      setError("Bio must contain at least 30 characters.");
      return;
    }

    if (!formData.profilePhoto.trim()) {
      setError("Profile photo URL is required.");
      return;
    }

    if (formData.activities.length === 0) {
      setError("Please select at least one activity.");
      return;
    }

    if (!formData.city.trim() || !formData.state.trim()) {
      setError("Please enter your city and state.");
      return;
    }

    if (
      !Number.isFinite(Number(formData.hourlyRate)) ||
      Number(formData.hourlyRate) <= 0
    ) {
      setError("Please enter a valid hourly rate.");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        displayName: formData.displayName.trim(),
        bio: formData.bio.trim(),
        gender: formData.gender,
        profilePhoto: formData.profilePhoto.trim(),
        gallery: formData.gallery,
        languages: formData.languages,
        interests: formData.interests,
        activities: formData.activities,
        state: formData.state.trim(),
        city: formData.city.trim(),
        hourlyRate: Number(formData.hourlyRate),
      };

      // Create companion profile as draft.
      await apiClient.post("/companions/profile", payload);

      // Submit the draft for admin approval.
      await apiClient.post("/companions/submit");

      setSuccess("Your companion profile has been submitted successfully!");

      setTimeout(() => {
        router.push("/buddy");
      }, 1500);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-4xl px-4 py-6 pb-28 sm:px-6 sm:py-10 md:pb-10">

        {/* Heading */}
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

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Become a Companion
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Create your companion profile and let people discover you
            for meaningful, friendly and non-sexual experiences.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Basic Information */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <UserRound size={21} />
              </div>

              <div>
                <h2 className="font-bold text-slate-900">
                  Basic Information
                </h2>
                <p className="text-xs text-slate-500">
                  Tell people a little about yourself.
                </p>
              </div>
            </div>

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
                />
              </div>

              <div>
                <label className={labelClass}>
                  Gender <span className="text-red-500">*</span>
                </label>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    { value: "MALE", label: "Male" },
                    { value: "FEMALE", label: "Female" },
                    { value: "OTHER", label: "Other" },
                    {
                      value: "PREFER_NOT_TO_SAY",
                      label: "Prefer not to say",
                    },
                  ].map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => updateField("gender", item.value)}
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
                    updateField("bio", e.target.value.slice(0, 500))
                  }
                  placeholder="Tell people about your personality, hobbies and the activities you enjoy..."
                  rows={5}
                  maxLength={500}
                  className={`${inputClass} resize-none`}
                  required
                />

                <p className="mt-2 text-xs text-slate-400">
                  Minimum 30 characters.
                </p>
              </div>
            </div>
          </section>

          {/* Profile Photos */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                <Camera size={21} />
              </div>

              <div>
                <h2 className="font-bold text-slate-900">
                  Profile Photos
                </h2>
                <p className="text-xs text-slate-500">
                  Add your profile picture and gallery images.
                </p>
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <label className={labelClass}>
                  Profile Photo URL <span className="text-red-500">*</span>
                </label>

                <input
                  type="url"
                  value={formData.profilePhoto}
                  onChange={(e) =>
                    updateField("profilePhoto", e.target.value)
                  }
                  placeholder="https://example.com/profile.jpg"
                  className={inputClass}
                  required
                />

                {formData.profilePhoto && (
                  <div className="mt-3 flex items-center gap-3">
                    <img
                      src={formData.profilePhoto}
                      alt="Profile preview"
                      className="h-16 w-16 rounded-xl border border-slate-200 object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                    <span className="text-xs text-slate-500">
                      Profile photo preview
                    </span>
                  </div>
                )}
              </div>

              <div>
                <label className={labelClass}>
                  Gallery Image URLs
                </label>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="url"
                    value={galleryInput}
                    onChange={(e) => setGalleryInput(e.target.value)}
                    placeholder="https://example.com/photo.jpg"
                    className={inputClass}
                  />

                  <button
                    type="button"
                    onClick={addGalleryImage}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-700"
                  >
                    <ImagePlus size={17} />
                    Add Image
                  </button>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {formData.gallery.map((image, index) => (
                    <div key={image} className="relative">
                      <img
                        src={image}
                        alt={`Gallery ${index + 1}`}
                        className="h-28 w-full rounded-xl border border-slate-200 object-cover"
                      />

                      <button
                        type="button"
                        onClick={() => removeItem("gallery", index)}
                        className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white text-red-500 shadow"
                        aria-label="Remove image"
                      >
                        <X size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Languages */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Languages size={21} />
              </div>

              <div>
                <h2 className="font-bold text-slate-900">
                  Languages
                </h2>
                <p className="text-xs text-slate-500">
                  Which languages can you speak?
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                value={languageInput}
                onChange={(e) => setLanguageInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addItem("languages", languageInput);
                    setLanguageInput("");
                  }
                }}
                placeholder="Enter a language"
                className={inputClass}
              />

              <button
                type="button"
                onClick={() => {
                  addItem("languages", languageInput);
                  setLanguageInput("");
                }}
                className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Add Language
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {formData.languages.map((item, index) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700"
                >
                  {item}
                  <button
                    type="button"
                    onClick={() => removeItem("languages", index)}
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
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-pink-50 text-pink-600">
                <Heart size={21} />
              </div>

              <div>
                <h2 className="font-bold text-slate-900">
                  Your Interests
                </h2>
                <p className="text-xs text-slate-500">
                  Add things you enjoy doing.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                value={interestInput}
                onChange={(e) => setInterestInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addItem("interests", interestInput);
                    setInterestInput("");
                  }
                }}
                placeholder="e.g. Travel, Music, Photography"
                className={inputClass}
              />

              <button
                type="button"
                onClick={() => {
                  addItem("interests", interestInput);
                  setInterestInput("");
                }}
                className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Add Interest
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {formData.interests.map((item, index) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-2 rounded-full bg-pink-50 px-3 py-2 text-sm font-medium text-pink-700"
                >
                  {item}
                  <button
                    type="button"
                    onClick={() => removeItem("interests", index)}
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
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                <Sparkles size={21} />
              </div>

              <div>
                <h2 className="font-bold text-slate-900">
                  Activities You Offer
                </h2>
                <p className="text-xs text-slate-500">
                  Select the activities you are comfortable with.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {ACTIVITY_OPTIONS.map((activity) => {
                const Icon = activity.icon;
                const selected = formData.activities.includes(
                  activity.value
                );

                return (
                  <button
                    key={activity.value}
                    type="button"
                    onClick={() => toggleActivity(activity.value)}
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
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <MapPin size={21} />
              </div>

              <div>
                <h2 className="font-bold text-slate-900">
                  Location & Pricing
                </h2>
                <p className="text-xs text-slate-500">
                  Set your location and hourly rate.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  State <span className="text-red-500">*</span>
                </label>

                <input
                  value={formData.state}
                  onChange={(e) => updateField("state", e.target.value)}
                  placeholder="e.g. Rajasthan"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>
                  City <span className="text-red-500">*</span>
                </label>

                <input
                  value={formData.city}
                  onChange={(e) => updateField("city", e.target.value)}
                  placeholder="e.g. Jaipur"
                  className={inputClass}
                  required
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
                  />
                </div>

                <p className="mt-2 text-xs text-slate-400">
                  Your hourly rate will be displayed on your public companion profile.
                </p>
              </div>
            </div>
          </section>

          {/* Safety Notice */}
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
                Buddy is a strictly non-sexual companionship platform.
                Keep your profile respectful, authentic and appropriate.
                All submitted profiles are reviewed by our admin team.
              </p>
            </div>
          </div>

          {/* Error / Success */}
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
            >
              {error}
            </div>
          )}

          {success && (
            <div
              role="status"
              className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
            >
              {success}
            </div>
          )}

          {/* Submit */}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <button
              type="button"
              onClick={() => router.push("/buddy")}
              disabled={loading}
              className="rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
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
        </form>
      </div>
    </div>
  );
}
