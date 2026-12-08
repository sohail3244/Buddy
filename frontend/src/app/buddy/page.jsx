"use client";

import React, {
  useMemo,
  useState,
  useRef,
  useEffect,
} from "react";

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
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

import { usePublicCompanions } from "@/hooks/useCompanion";

// ============================================
// HELPERS
// ============================================

const getCompanions = (response) => {
  const data = response?.data;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.companions)) return data.companions;
  if (Array.isArray(data?.profiles)) return data.profiles;

  if (Array.isArray(data?.data?.companions)) {
    return data.data.companions;
  }

  if (Array.isArray(data?.data?.profiles)) {
    return data.data.profiles;
  }

  return [];
};

// ============================================
// FILTER OPTIONS
// ============================================

const genderOptions = [
  { label: "Everyone", value: "ALL" },
  { label: "Male", value: "MALE" },
  { label: "Female", value: "FEMALE" },
  { label: "Other", value: "OTHER" },
];

const activityOptions = [
  { label: "All", value: "ALL", icon: Sparkles },
  { label: "Coffee", value: "COFFEE", icon: Coffee },
  { label: "Movie", value: "MOVIE", icon: Film },
  { label: "Shopping", value: "SHOPPING", icon: ShoppingBag },
  { label: "Dining", value: "DINING", icon: Utensils },
  { label: "Events", value: "EVENTS", icon: CalendarDays },
  { label: "Travel", value: "TRAVEL", icon: Plane },
  { label: "Walking", value: "WALKING", icon: Footprints },
];

// ============================================
// MAIN PAGE
// ============================================

export default function BuddyHomePage() {
  const [selectedGender, setSelectedGender] = useState("ALL");

  const [selectedActivity, setSelectedActivity] = useState("ALL");

  const [canScrollLeft, setCanScrollLeft] = useState(false);

  const [canScrollRight, setCanScrollRight] = useState(false);

  const sliderRef = useRef(null);

  // ============================================
  // FETCH LATEST 10 COMPANIONS
  // ============================================

  const {
    data,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = usePublicCompanions({
    page: 1,
    limit: 10,
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  // ============================================
  // SORT NEWEST COMPANIONS FIRST
  // ============================================

  const companions = useMemo(() => {
    return [...getCompanions(data)]
      .sort((a, b) => {
        const firstDate =
          new Date(a.createdAt || 0).getTime() || 0;

        const secondDate =
          new Date(b.createdAt || 0).getTime() || 0;

        return secondDate - firstDate;
      })
      .slice(0, 10);
  }, [data]);

  // ============================================
  // FILTER COMPANIONS
  // ============================================

  const filteredCompanions = useMemo(() => {
    return companions.filter((companion) => {
      const activities = Array.isArray(companion.activities)
        ? companion.activities
        : [];

      const matchesGender =
        selectedGender === "ALL" ||
        (companion.user?.gender || companion.gender) ===
          selectedGender;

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
    selectedGender !== "ALL" ||
    selectedActivity !== "ALL";

  // ============================================
  // SLIDER CONTROLS
  // ============================================

  const updateSliderButtons = () => {
    const slider = sliderRef.current;

    if (!slider) {
      setCanScrollLeft(false);
      setCanScrollRight(false);
      return;
    }

    const {
      scrollLeft,
      scrollWidth,
      clientWidth,
    } = slider;

    setCanScrollLeft(scrollLeft > 5);

    setCanScrollRight(
      scrollLeft + clientWidth < scrollWidth - 5
    );
  };

  const scrollSlider = (direction) => {
    const slider = sliderRef.current;

    if (!slider) return;

    const firstCard = slider.firstElementChild;

    const gap =
      parseFloat(window.getComputedStyle(slider).columnGap) || 0;

    const scrollAmount = firstCard
      ? firstCard.getBoundingClientRect().width + gap
      : slider.clientWidth;

    slider.scrollBy({
      left:
        direction === "left"
          ? -scrollAmount
          : scrollAmount,

      behavior: "smooth",
    });
  };

  // ============================================
  // RESET SLIDER WHEN FILTERS CHANGE
  // ============================================

  useEffect(() => {
    const slider = sliderRef.current;

    if (slider) {
      slider.scrollTo({
        left: 0,
        behavior: "instant",
      });
    }

    updateSliderButtons();
  }, [selectedGender, selectedActivity]);

  // ============================================
  // UPDATE SLIDER BUTTONS
  // ============================================

  useEffect(() => {
    const slider = sliderRef.current;

    if (!slider) {
      updateSliderButtons();
      return;
    }

    updateSliderButtons();

    slider.addEventListener(
      "scroll",
      updateSliderButtons,
      { passive: true }
    );

    const observer = new ResizeObserver(
      updateSliderButtons
    );

    observer.observe(slider);

    return () => {
      slider.removeEventListener(
        "scroll",
        updateSliderButtons
      );

      observer.disconnect();
    };
  }, [filteredCompanions, isLoading, isError]);

  // ============================================
  // PAGE UI
  // ============================================

  return (
    <main className="overflow-x-hidden bg-[#F6F8FC] pb-2 sm:pb-4">

      {/* ====================================== */}
      {/* HERO SECTION */}
      {/* ====================================== */}

      <section className="relative isolate overflow-hidden bg-linear-to-br from-blue-700 via-indigo-700 to-violet-800 px-4 py-8 text-white sm:px-6 sm:py-14 lg:py-16">

        {/* Background Decoration */}

        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full border-30 border-white/5 sm:h-96 sm:w-96" />

        <div className="pointer-events-none absolute -bottom-40 left-1/3 h-80 w-80 rounded-full border-40 border-white/5" />

        <div className="relative mx-auto max-w-7xl">

          <div className="max-w-2xl">

            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-semibold tracking-wide text-blue-50 backdrop-blur-sm sm:mb-5 sm:text-xs">

              <Heart
                size={13}
                fill="currentColor"
              />

              FIND YOUR PERFECT COMPANION

            </span>

            <h1 className="text-[28px] font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">

              Make every moment

              <span className="block text-blue-200">
                more memorable.
              </span>

            </h1>

            <p className="mt-3 max-w-lg text-xs leading-6 text-blue-100 sm:mt-5 sm:text-base sm:leading-7">

              Discover companions for coffee, movies,
              shopping, events and meaningful everyday
              experiences.

            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-blue-100 sm:mt-7 sm:text-sm">

              <div className="flex items-center gap-1.5">

                <Users size={15} />

                <span>
                  Discover companions
                </span>

              </div>

              <div className="flex items-center gap-1.5">

                <Heart size={15} />

                <span>
                  Meaningful experiences
                </span>

              </div>

            </div>

          </div>

        </div>

      </section>

      {/* ====================================== */}
      {/* COMPANION SECTION */}
      {/* ====================================== */}

      <section className="mx-auto max-w-7xl px-3 pt-6 pb-2 sm:px-6 sm:pt-10 sm:pb-4 lg:px-8">

        {/* ====================================== */}
        {/* SECTION HEADING */}
        {/* ====================================== */}

        <div className="mb-5 flex items-center justify-between gap-3">

          <div className="min-w-0">

            <span className="text-[10px] font-bold uppercase tracking-widest text-blue-600 sm:text-xs">

              Discover people

            </span>

            <h2 className="mt-1 text-xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">

              Explore Companions

            </h2>

            <p className="mt-1 text-xs text-slate-500 sm:text-sm">

              Find your perfect companion.

            </p>

          </div>

          {/* MORE COMPANIONS BUTTON */}

          <Link
            href="/buddy/companions"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2.5 text-[11px] font-semibold text-white transition hover:bg-blue-700 active:scale-95 sm:px-4 sm:text-sm"
          >

            More Companions

            <ArrowRight
              size={15}
              className="shrink-0"
            />

          </Link>

        </div>

        {/* ====================================== */}
        {/* COMPACT FILTERS */}
        {/* ====================================== */}

        <div className="mb-6 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm sm:p-4">

          {/* Filter Header */}

          <div className="mb-3 flex items-center justify-between gap-2">

            <div className="flex items-center gap-2">

              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600">

                <SlidersHorizontal size={15} />

              </div>

              <h3 className="text-xs font-bold text-slate-800 sm:text-sm">

                Find your match

              </h3>

            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1.5 text-[10px] font-semibold text-slate-600 transition hover:bg-red-50 hover:text-red-600"
              >

                <X size={12} />

                Clear

              </button>
            )}

          </div>

          {/* ====================================== */}
          {/* GENDER FILTER */}
          {/* ====================================== */}

          <div className="flex items-center gap-2 sm:gap-4">

            <span className="w-12 shrink-0 text-[11px] font-semibold text-slate-500 sm:w-16 sm:text-xs">

              Gender

            </span>

            <div className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto scrollbar-none [&::-webkit-scrollbar]:hidden">

              {genderOptions.map((gender) => {
                const isSelected =
                  selectedGender === gender.value;

                return (
                  <button
                    key={gender.value}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      setSelectedGender(gender.value)
                    }
                    className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-2 text-[11px] font-semibold transition sm:px-4 sm:text-xs ${
                      isSelected
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50"
                    }`}
                  >

                    {gender.label}

                  </button>
                );
              })}

            </div>

          </div>

          {/* Divider */}

          <div className="my-3 border-t border-slate-100" />

          {/* ====================================== */}
          {/* ACTIVITY FILTER */}
          {/* ====================================== */}

          <div className="flex items-center gap-2 sm:gap-4">

            <span className="w-12 shrink-0 text-[11px] font-semibold text-slate-500 sm:w-16 sm:text-xs">

              Activity

            </span>

            <div className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto scrollbar-none [&::-webkit-scrollbar]:hidden">

              {activityOptions.map((activity) => {
                const Icon = activity.icon;

                const isSelected =
                  selectedActivity === activity.value;

                return (
                  <button
                    key={activity.value}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      setSelectedActivity(activity.value)
                    }
                    className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-2 text-[11px] font-semibold transition sm:text-xs ${
                      isSelected
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50"
                    }`}
                  >

                    <Icon size={13} />

                    {activity.label}

                  </button>
                );
              })}

            </div>

          </div>

        </div>

        {/* ====================================== */}
        {/* LOADING STATE */}
        {/* ====================================== */}

        {isLoading && (
          <div className="flex gap-3 overflow-hidden sm:gap-4">

            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="w-[76%] shrink-0 animate-pulse overflow-hidden rounded-2xl border border-slate-100 bg-white min-[420px]:w-[58%] sm:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-3rem)/4)] xl:w-[calc((100%-4rem)/5)]"
              >

                <div className="aspect-4/5 bg-slate-200" />

                <div className="space-y-3 p-4">

                  <div className="h-4 w-3/4 rounded bg-slate-200" />

                  <div className="h-3 w-1/2 rounded bg-slate-100" />

                  <div className="h-3 w-full rounded bg-slate-100" />

                  <div className="h-3 w-4/5 rounded bg-slate-100" />

                  <div className="flex gap-2">

                    <div className="h-6 w-16 rounded-full bg-slate-100" />

                    <div className="h-6 w-16 rounded-full bg-slate-100" />

                  </div>

                  <div className="h-10 w-full rounded-xl bg-slate-200" />

                </div>

              </div>
            ))}

          </div>
        )}

        {/* ====================================== */}
        {/* ERROR STATE */}
        {/* ====================================== */}

        {isError && !isLoading && (
          <div className="rounded-2xl border border-red-100 bg-white px-5 py-10 text-center shadow-sm">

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

        {/* ====================================== */}
        {/* LATEST COMPANION SLIDER */}
        {/* ====================================== */}

        {!isLoading && !isError && (
          <>
            {filteredCompanions.length > 0 ? (
              <div>

                {/* Slider Heading */}

                <div className="mb-3 flex items-center justify-between gap-3">

                  <div>

                    <h3 className="text-base font-extrabold text-slate-900 sm:text-lg">

                      Latest Companions

                    </h3>

                    <p className="mt-0.5 text-[11px] text-slate-400 sm:text-xs">

                      Showing {filteredCompanions.length} latest profiles

                    </p>

                  </div>

                  {/* ====================================== */}
                  {/* SLIDER ARROW BUTTONS */}
                  {/* ====================================== */}

                  <div className="flex shrink-0 items-center gap-2">

                    <button
                      type="button"
                      aria-label="Previous companions"
                      onClick={() => scrollSlider("left")}
                      disabled={!canScrollLeft}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-blue-600 hover:bg-blue-600 hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-slate-700 sm:h-10 sm:w-10"
                    >

                      <ChevronLeft size={20} />

                    </button>

                    <button
                      type="button"
                      aria-label="Next companions"
                      onClick={() => scrollSlider("right")}
                      disabled={!canScrollRight}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-blue-600 hover:bg-blue-600 hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-slate-700 sm:h-10 sm:w-10"
                    >

                      <ChevronRight size={20} />

                    </button>

                  </div>

                </div>

                {/* ====================================== */}
                {/* SLIDER CONTAINER */}
                {/* ====================================== */}

                <div
                  ref={sliderRef}
                  tabIndex={0}
                  aria-label="Companion profiles"
                  className="flex snap-x snap-mandatory items-stretch gap-3 overflow-x-auto overscroll-x-contain scroll-smooth pb-2 outline-none focus-visible:ring-2 focus-visible:ring-blue-500 scrollbar-none [&::-webkit-scrollbar]:hidden sm:gap-4"
                >

                  {filteredCompanions.map((companion) => (
                    <div
                      key={companion.id}
                      className="w-[76%] min-w-0 shrink-0 snap-start min-[420px]:w-[58%] sm:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-3rem)/4)] xl:w-[calc((100%-4rem)/5)]"
                    >

                      <CompanionCard
                        companion={companion}
                      />

                    </div>
                  ))}

                </div>

                {/* Mobile Swipe Indicator */}

                {(canScrollLeft || canScrollRight) && (
                  <div className="mt-1 flex items-center justify-center gap-2 text-[10px] font-medium text-slate-400 sm:hidden">

                    <ChevronLeft size={13} />

                    Swipe to explore more

                    <ChevronRight size={13} />

                  </div>
                )}

              </div>
            ) : (

              /* ====================================== */
              /* EMPTY STATE */
              /* ====================================== */

              <div className="rounded-2xl border border-slate-200 bg-white px-5 py-12 text-center shadow-sm">

                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-300">

                  <Users size={28} />

                </div>

                <h3 className="mt-4 text-base font-bold text-slate-900">

                  No companions found

                </h3>

                <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-slate-500 sm:text-sm">

                  We couldn't find companions matching
                  your selected gender and activity.
                  Try changing your filters.

                </p>

                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700 sm:text-sm"
                >

                  Clear Filters

                </button>

              </div>
            )}
          </>
        )}

        {/* ====================================== */}
        {/* UPDATING STATE */}
        {/* ====================================== */}

        {isFetching && !isLoading && (
          <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-400">

            <Loader2
              size={14}
              className="animate-spin"
            />

            Updating companions...

          </div>
        )}

      </section>

    </main>
  );
}

// ============================================
// COMPANION CARD
// ============================================

function CompanionCard({ companion }) {
  const user = companion.user || {};

  const activities = Array.isArray(companion.activities)
    ? companion.activities
    : [];

  const displayName =
    user.name ||
    companion.displayName ||
    "Companion";

  const profilePhoto =
    user.profilePhoto ||
    companion.profilePhoto ||
    null;

  const location =
    [
      user.city || companion.city,
      user.state || companion.state,
    ]
      .filter(Boolean)
      .join(", ") || "Location not specified";

  const gender =
    user.gender ||
    companion.gender;

  const genderLabel = gender
    ? gender.replaceAll("_", " ").toLowerCase()
    : null;

  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition duration-300 hover:border-blue-200 hover:shadow-md">

      {/* ====================================== */}
      {/* PROFILE IMAGE */}
      {/* ====================================== */}

      <Link
        href={`/buddy/${companion.id}`}
        className="relative block aspect-4/5 overflow-hidden bg-slate-100"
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
              size={65}
              strokeWidth={1.2}
              className="text-blue-300"
            />

          </div>
        )}

        {/* Image Gradient */}

        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/75 via-black/5 to-transparent" />

        {/* Available Badge */}

        <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1.5 text-[10px] font-bold text-emerald-700 shadow-sm">

          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />

          Available

        </div>

        {/* Gender Badge */}

        {genderLabel && (
          <span className="absolute right-3 top-3 rounded-full border border-white/20 bg-black/30 px-2.5 py-1.5 text-[10px] font-semibold capitalize text-white backdrop-blur-md">

            {genderLabel}

          </span>
        )}

        {/* Profile Name and Location */}

        <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4">

          <h3 className="truncate text-lg font-extrabold text-white sm:text-xl">

            {displayName}

          </h3>

          <div className="mt-1 flex min-w-0 items-center gap-1 text-[11px] text-white/80">

            <MapPin
              size={13}
              className="shrink-0"
            />

            <span className="truncate">

              {location}

            </span>

          </div>

        </div>

      </Link>

      {/* ====================================== */}
      {/* CARD DETAILS */}
      {/* ====================================== */}

      <div className="flex flex-1 flex-col p-3.5 sm:p-4">

        {/* Pricing */}

        <div className="flex items-center justify-between gap-2">

          <span className="text-[11px] font-medium text-slate-400">

            Starting from

          </span>

          <div className="flex items-baseline gap-0.5">

            <IndianRupee
              size={15}
              className="self-center text-blue-600"
            />

            <span className="text-xl font-extrabold text-blue-600">

              {companion.hourlyRate ?? "—"}

            </span>

            <span className="ml-0.5 text-[10px] font-medium text-slate-400">

              /hr

            </span>

          </div>

        </div>

        {/* Bio */}

        <p className="mt-3 line-clamp-2 min-h-10 text-xs leading-5 text-slate-500">

          {companion.bio ||
            "Explore this companion's profile and discover more."}

        </p>

        {/* Activities */}

        <div className="mb-4 mt-3 flex min-h-7 flex-wrap items-center gap-1.5">

          {activities.slice(0, 2).map((activity) => {
            const activityOption =
              activityOptions.find(
                (item) => item.value === activity
              );

            const Icon =
              activityOption?.icon || Sparkles;

            return (
              <span
                key={activity}
                className="inline-flex max-w-full items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1.5 text-[10px] font-semibold capitalize text-blue-700"
              >

                <Icon
                  size={12}
                  className="shrink-0"
                />

                <span className="truncate">

                  {activityOption?.label ||
                    activity
                      .replaceAll("_", " ")
                      .toLowerCase()}

                </span>

              </span>
            );
          })}

          {activities.length > 2 && (
            <span className="rounded-full bg-slate-100 px-2.5 py-1.5 text-[10px] font-semibold text-slate-500">

              +{activities.length - 2}

            </span>
          )}

        </div>

        {/* ====================================== */}
        {/* VIEW PROFILE BUTTON */}
        {/* ====================================== */}

        <Link
          href={`/buddy/${companion.id}`}
          className="mt-auto flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-3 py-3 text-xs font-bold text-white transition hover:bg-blue-700 active:scale-[0.98] sm:text-sm"
        >

          View Profile

          <ArrowRight size={16} />

        </Link>

      </div>

    </article>
  );
}