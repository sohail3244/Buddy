
"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  MapPin,
  IndianRupee,
  Users,
  Loader2,
  Heart,
  ArrowRight,
  RefreshCw,
  Coffee,
  Film,
  ShoppingBag,
  Utensils,
  CalendarDays,
  Plane,
  Footprints,
  Sparkles,
  UserRound,
  SlidersHorizontal,
} from "lucide-react";
import { usePublicCompanions } from "@/hooks/useCompanion";

const getCompanions = (response) => {
  const data = response?.data;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.companions)) return data.companions;
  if (Array.isArray(data?.profiles)) return data.profiles;
  if (Array.isArray(data?.data?.companions)) return data.data.companions;
  if (Array.isArray(data?.data?.profiles)) return data.data.profiles;

  return [];
};

const genderOptions = [
  { label: "Everyone", value: "ALL" },
  { label: "Male", value: "MALE" },
  { label: "Female", value: "FEMALE" },
  { label: "Other", value: "OTHER" },
];

const activityOptions = [
  { label: "All Activities", value: "ALL", icon: Sparkles },
  { label: "Coffee", value: "COFFEE", icon: Coffee },
  { label: "Movie", value: "MOVIE", icon: Film },
  { label: "Shopping", value: "SHOPPING", icon: ShoppingBag },
  { label: "Dining", value: "DINING", icon: Utensils },
  { label: "Events", value: "EVENTS", icon: CalendarDays },
  { label: "Travel", value: "TRAVEL", icon: Plane },
  { label: "Walking", value: "WALKING", icon: Footprints },
];

export default function BuddyHomePage() {
  const [selectedGender, setSelectedGender] = useState("ALL");
  const [selectedActivity, setSelectedActivity] = useState("ALL");

  const {
    data,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = usePublicCompanions({
    page: 1,
    limit: 50,
  });

  const companions = useMemo(() => getCompanions(data), [data]);

  const filteredCompanions = useMemo(() => {
    return companions.filter((companion) => {
      const activities = Array.isArray(companion.activities)
        ? companion.activities
        : [];

      const matchesGender =
        selectedGender === "ALL" ||
        (companion.user?.gender || companion.gender) === selectedGender;

      const matchesActivity =
        selectedActivity === "ALL" ||
        activities.includes(selectedActivity);

      return matchesGender && matchesActivity;
    });
  }, [companions, selectedGender, selectedActivity]);

  const clearFilters = () => {
    setSelectedGender("ALL");
    setSelectedActivity("ALL");
  };

  const hasActiveFilters =
    selectedGender !== "ALL" || selectedActivity !== "ALL";

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <section className="relative isolate overflow-hidden bg-linear-to-br from-blue-700 via-indigo-700 to-violet-800 px-4 py-16 text-white sm:py-20">
        <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full border-45der-white/5" />
        <div className="pointer-events-none absolute -bottom-40 left-1/3 h-96 w-96 rounded-full border-55 border-white/5" />

        <div className="relative mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wide text-blue-50 backdrop-blur-sm sm:text-sm">
              <Heart size={16} fill="currentColor" />
              FIND YOUR PERFECT COMPANION
            </span>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Make every moment
              <span className="block text-blue-200">
                more memorable.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-blue-100 sm:text-base">
              Discover companions for coffee, movies, shopping, events
              and meaningful everyday experiences.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5 text-sm text-blue-100">
              <div className="flex items-center gap-2">
                <Users size={18} />
                <span>Discover companions</span>
              </div>

              <div className="flex items-center gap-2">
                <Heart size={17} />
                <span>Meaningful experiences</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Companion Section */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {/* Section Heading */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-sm font-bold uppercase tracking-wider text-blue-600">
              Discover people
            </span>

            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Explore Companions
            </h2>

            <p className="mt-2 text-sm text-slate-500 sm:text-base">
              Find the right companion for your next experience.
            </p>
          </div>

          <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm">
            <Users size={18} className="text-blue-600" />
            {filteredCompanions.length} Available
          </div>
        </div>

        {/* Filters */}
        <div className="mb-9 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <SlidersHorizontal size={18} />
              </div>

              <div>
                <h3 className="font-bold text-slate-900">
                  Find your match
                </h3>
                <p className="text-xs text-slate-500">
                  Filter by gender and activity
                </p>
              </div>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-semibold text-blue-600 transition hover:text-blue-800 sm:text-sm"
              >
                Clear filters
              </button>
            )}
          </div>

          {/* Gender Filter */}
          <div>
            <p className="mb-3 text-sm font-semibold text-slate-700">
              Gender
            </p>

            <div className="flex flex-wrap gap-2">
              {genderOptions.map((gender) => (
                <button
                  key={gender.value}
                  type="button"
                  onClick={() => setSelectedGender(gender.value)}
                  className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                    selectedGender === gender.value
                      ? "border-blue-600 bg-blue-600 text-white shadow-md shadow-blue-600/20"
                      : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                  }`}
                >
                  {gender.label}
                </button>
              ))}
            </div>
          </div>

          <div className="my-5 border-t border-slate-100" />

          {/* Activity Filter */}
          <div>
            <p className="mb-3 text-sm font-semibold text-slate-700">
              Activity
            </p>

            <div className="flex gap-2 overflow-x-auto pb-2">
              {activityOptions.map((activity) => {
                const Icon = activity.icon;
                const isSelected =
                  selectedActivity === activity.value;

                return (
                  <button
                    key={activity.value}
                    type="button"
                    onClick={() => setSelectedActivity(activity.value)}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                      isSelected
                        ? "border-blue-600 bg-blue-600 text-white shadow-md shadow-blue-600/20"
                        : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                    }`}
                  >
                    <Icon size={16} />
                    {activity.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="flex min-h-72 items-center justify-center rounded-2xl border border-slate-200 bg-white">
            <div className="text-center">
              <Loader2
                className="mx-auto animate-spin text-blue-600"
                size={38}
              />
              <p className="mt-4 text-sm font-medium text-slate-500">
                Finding companions for you...
              </p>
            </div>
          </div>
        )}

        {/* Error */}
        {isError && !isLoading && (
          <div className="rounded-2xl border border-red-100 bg-white p-10 text-center shadow-sm">
            <p className="font-bold text-slate-800">
              Unable to load companions
            </p>

            <p className="mt-2 text-sm text-slate-500">
              Something went wrong. Please try again.
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        )}

        {/* Companion Grid */}
        {!isLoading && !isError && (
          <>
            {filteredCompanions.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
                {filteredCompanions.map((companion) => (
                  <CompanionCard
                    key={companion.id}
                    companion={companion}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center shadow-sm">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-300">
                  <Users size={34} />
                </div>

                <h3 className="mt-5 text-lg font-bold text-slate-900">
                  No companions found
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                  We couldn't find companions matching your selected
                  gender and activity. Try changing your filters.
                </p>

                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-6 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </>
        )}

        {isFetching && !isLoading && (
          <p className="mt-5 text-center text-xs text-slate-400">
            Updating companions...
          </p>
        )}
      </section>
    </div>
  );
}



function CompanionCard({ companion }) {
  const user = companion.user || {};

  const activities = Array.isArray(companion.activities)
    ? companion.activities
    : [];

  const displayName = user.name || companion.displayName || "Companion";

  const profilePhoto =
    user.profilePhoto || companion.profilePhoto || null;

  const location =
    [user.city || companion.city, user.state || companion.state]
      .filter(Boolean)
      .join(", ") || "Location not specified";

  const gender = user.gender || companion.gender;

  const genderLabel = gender
    ? gender.replaceAll("_", " ").toLowerCase()
    : null;

  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg">

      {/* Profile Image */}
      <Link
        href={`/buddy/${companion.id}`}
        className="relative block aspect-5/4 overflow-hidden bg-slate-100"
      >
        {profilePhoto ? (
          <img
            src={profilePhoto}
            alt={displayName}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-linear-to-br from-blue-100 to-indigo-100">
            <UserRound
              size={42}
              strokeWidth={1.3}
              className="text-blue-400"
            />
          </div>
        )}

        <div className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-1 text-[10px] font-bold text-emerald-700 shadow-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Available
        </div>

        {genderLabel && (
          <span className="absolute right-2 top-2 rounded-full bg-slate-900/50 px-2 py-1 text-[10px] font-semibold capitalize text-white backdrop-blur-sm">
            {genderLabel}
          </span>
        )}
      </Link>

      {/* Details */}
      <div className="flex flex-1 flex-col p-2.5 sm:p-3">
        <div className="flex min-w-0 items-start justify-between gap-1">
          <h3 className="truncate text-sm font-bold text-slate-900 sm:text-base">
            {displayName}
          </h3>

          <div className="flex shrink-0 items-center gap-0.5 text-xs font-bold text-blue-700">
            <IndianRupee size={12} />
            {companion.hourlyRate ?? "—"}
          </div>
        </div>

        <div className="mt-1 flex min-w-0 items-center gap-1 text-[11px] text-slate-500 sm:text-xs">
          <MapPin size={12} className="shrink-0 text-blue-500" />
          <span className="truncate">{location}</span>
        </div>

        {/* Bio */}
        <p className="mt-2 line-clamp-2 min-h-8 text-[11px] leading-4 text-slate-500 sm:text-xs">
          {companion.bio ||
            "Explore this companion's profile and discover more."}
        </p>

        {/* Activities */}
        <div className="mt-2 flex min-h-5 flex-wrap gap-1">
          {activities.slice(0, 2).map((activity) => (
            <span
              key={activity}
              className="max-w-full truncate rounded-md bg-blue-50 px-2 py-1 text-[10px] font-semibold text-blue-700"
            >
              {activity.replaceAll("_", " ")}
            </span>
          ))}

          {activities.length > 2 && (
            <span className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500">
              +{activities.length - 2}
            </span>
          )}
        </div>

        <p className="mt-2 text-[10px] text-slate-400">
          Per hour
        </p>

        {/* Profile Button */}
        <Link
          href={`/buddy/${companion.id}`}
          className="mt-2 flex w-full items-center justify-center gap-1 rounded-lg bg-blue-600 px-2 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
        >
          View Profile
          <ArrowRight size={14} />
        </Link>
      </div>
    </article>
  );
}


