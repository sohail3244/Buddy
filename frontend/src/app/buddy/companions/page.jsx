
"use client";

import React, { useMemo, useState, useEffect } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  ArrowRight,
  Search,
  SlidersHorizontal,
  MapPin,
  IndianRupee,
  Users,
  UserRound,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X,
  Coffee,
  Film,
  ShoppingBag,
  Utensils,
  CalendarDays,
  Plane,
  Footprints,
  Sparkles,
  RefreshCw,
  Check,
  Loader2,
} from "lucide-react";

import { usePublicCompanions } from "@/hooks/useCompanion";

// ============================================
// CONSTANTS
// ============================================

const PAGE_SIZE = 12;
const FETCH_LIMIT = 50;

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

const sortOptions = [
  { label: "Newest First", value: "NEWEST" },
  { label: "Oldest First", value: "OLDEST" },
  { label: "Price: Low to High", value: "PRICE_LOW" },
  { label: "Price: High to Low", value: "PRICE_HIGH" },
  { label: "Name: A to Z", value: "NAME_ASC" },
];

const initialFilters = {
  gender: "ALL",
  activity: "ALL",
  city: "ALL",
  minPrice: "",
  maxPrice: "",
};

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

const getPagination = (response) => {
  return (
    response?.data?.pagination ||
    response?.data?.data?.pagination ||
    response?.pagination ||
    null
  );
};

const getName = (companion) => {
  return (
    companion?.user?.name ||
    companion?.displayName ||
    "Companion"
  );
};

const getCity = (companion) => {
  return companion?.user?.city || companion?.city || "";
};

const getState = (companion) => {
  return companion?.user?.state || companion?.state || "";
};

const getGender = (companion) => {
  return companion?.user?.gender || companion?.gender || "";
};

const getActivities = (companion) => {
  return Array.isArray(companion?.activities)
    ? companion.activities
    : [];
};

const getPrice = (companion) => {
  if (companion?.hourlyRate == null) return null;

  const price = Number(companion.hourlyRate);

  return Number.isFinite(price) ? price : null;
};

const getCreatedAt = (companion) => {
  return new Date(companion?.createdAt || 0).getTime() || 0;
};

const formatPrice = (price) => {
  if (price == null) return "—";

  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
  }).format(price);
};

// ============================================
// MAIN PAGE
// ============================================

export default function AllCompanionsPage() {
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(initialFilters);
  const [sortBy, setSortBy] = useState("NEWEST");

  const [currentPage, setCurrentPage] = useState(1);

  const [showMobileFilters, setShowMobileFilters] =
    useState(false);

  // API pagination states

  const [fetchPage, setFetchPage] = useState(1);

  const [loadedCompanions, setLoadedCompanions] =
    useState([]);

  const [allLoaded, setAllLoaded] = useState(false);

  const {
    data,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = usePublicCompanions({
    page: fetchPage,
    limit: FETCH_LIMIT,
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  // ============================================
  // LOAD ALL API PAGES
  // ============================================

  useEffect(() => {
    if (!data || isFetching || isError || allLoaded) return;

    const profiles = getCompanions(data);
    const pagination = getPagination(data);

    // Avoid processing a previous page's response.

    if (
      pagination?.page != null &&
      Number(pagination.page) !== fetchPage
    ) {
      return;
    }

    setLoadedCompanions((previous) => {
      const merged = new Map(
        previous.map((profile) => [profile.id, profile])
      );

      profiles.forEach((profile) => {
        merged.set(profile.id, profile);
      });

      return Array.from(merged.values());
    });

    let hasNextPage = false;

    if (pagination?.hasNextPage != null) {
      hasNextPage = Boolean(pagination.hasNextPage);
    } else if (pagination?.totalPages != null) {
      hasNextPage = fetchPage < Number(pagination.totalPages);
    } else if (pagination?.total != null) {
      hasNextPage =
        fetchPage * FETCH_LIMIT < Number(pagination.total);
    } else {
      hasNextPage = profiles.length === FETCH_LIMIT;
    }

    // Stop if API returns an empty or repeated page.

    const hasNewProfiles = profiles.some(
      (profile) =>
        !loadedCompanions.some(
          (existing) => existing.id === profile.id
        )
    );

    if (
      hasNextPage &&
      profiles.length > 0 &&
      hasNewProfiles
    ) {
      setFetchPage((previous) => previous + 1);
    } else {
      setAllLoaded(true);
    }
  }, [
    data,
    isFetching,
    isError,
    allLoaded,
    fetchPage,
    loadedCompanions,
  ]);

  const companions = loadedCompanions;

  const isInitialLoading =
    !allLoaded &&
    companions.length === 0 &&
    !isError;

  // ============================================
  // DYNAMIC CITY OPTIONS
  // ============================================

  const cityOptions = useMemo(() => {
    return [
      ...new Set(
        companions
          .map((companion) => getCity(companion))
          .filter(Boolean)
      ),
    ].sort((a, b) => a.localeCompare(b));
  }, [companions]);

  // ============================================
  // FILTER AND SORT
  // ============================================

  const filteredCompanions = useMemo(() => {
    const query = search.trim().toLowerCase();

    const result = companions.filter((companion) => {
      const name = getName(companion);
      const city = getCity(companion);
      const state = getState(companion);
      const gender = getGender(companion);
      const activities = getActivities(companion);
      const price = getPrice(companion);

      const searchableText = [
        name,
        city,
        state,
        companion.bio || "",
        ...activities,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !query || searchableText.includes(query);

      const matchesGender =
        filters.gender === "ALL" ||
        gender === filters.gender;

      const matchesActivity =
        filters.activity === "ALL" ||
        activities.includes(filters.activity);

      const matchesCity =
        filters.city === "ALL" ||
        city === filters.city;

      const matchesMinPrice =
        filters.minPrice === "" ||
        (price !== null &&
          price >= Number(filters.minPrice));

      const matchesMaxPrice =
        filters.maxPrice === "" ||
        (price !== null &&
          price <= Number(filters.maxPrice));

      return (
        matchesSearch &&
        matchesGender &&
        matchesActivity &&
        matchesCity &&
        matchesMinPrice &&
        matchesMaxPrice
      );
    });

    result.sort((a, b) => {
      switch (sortBy) {
        case "OLDEST":
          return getCreatedAt(a) - getCreatedAt(b);

        case "PRICE_LOW":
          return (
            (getPrice(a) ?? Infinity) -
            (getPrice(b) ?? Infinity)
          );

        case "PRICE_HIGH":
          return (
            (getPrice(b) ?? -Infinity) -
            (getPrice(a) ?? -Infinity)
          );

        case "NAME_ASC":
          return getName(a).localeCompare(getName(b));

        case "NEWEST":
        default:
          return getCreatedAt(b) - getCreatedAt(a);
      }
    });

    return result;
  }, [companions, search, filters, sortBy]);

  // ============================================
  // DISPLAY PAGINATION
  // ============================================

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCompanions.length / PAGE_SIZE)
  );

  const activePage = Math.min(currentPage, totalPages);

  const startIndex = (activePage - 1) * PAGE_SIZE;

  const paginatedCompanions = filteredCompanions.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );

  const visiblePages = useMemo(() => {
    const start = Math.max(
      1,
      Math.min(activePage - 2, totalPages - 4)
    );

    const end = Math.min(totalPages, start + 4);

    return Array.from(
      { length: end - start + 1 },
      (_, index) => start + index
    );
  }, [activePage, totalPages]);

  // ============================================
  // FILTER HANDLERS
  // ============================================

  const updateFilter = (key, value) => {
    setFilters((previous) => ({
      ...previous,
      [key]: value,
    }));

    setCurrentPage(1);
  };

  const clearFilters = () => {
    setFilters({ ...initialFilters });
    setSearch("");
    setSortBy("NEWEST");
    setCurrentPage(1);
  };

  const activeFilterCount = [
    filters.gender !== "ALL",
    filters.activity !== "ALL",
    filters.city !== "ALL",
    filters.minPrice !== "",
    filters.maxPrice !== "",
  ].filter(Boolean).length;

  const hasActiveFilters =
    activeFilterCount > 0 || search.trim() !== "";

  const invalidPriceRange =
    filters.minPrice !== "" &&
    filters.maxPrice !== "" &&
    Number(filters.minPrice) > Number(filters.maxPrice);

  const changePage = (page) => {
    if (page < 1 || page > totalPages) return;

    setCurrentPage(page);

    document
      .getElementById("companion-results")
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  };

  // ============================================
  // MOBILE FILTER MODAL
  // ============================================

  useEffect(() => {
    if (!showMobileFilters) return;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setShowMobileFilters(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;

      window.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [showMobileFilters]);

  // ============================================
  // PAGE UI
  // ============================================

  return (
    <main className="overflow-x-hidden bg-[#F6F8FC] pb-4">

      {/* ====================================== */}
      {/* PAGE HEADER */}
      {/* ====================================== */}

      <section className="border-b border-slate-200 bg-white">

        <div className="mx-auto max-w-7xl px-3 py-5 sm:px-6 sm:py-8 lg:px-8">

          <Link
            href="/buddy"
            className="mb-4 inline-flex items-center gap-2 text-xs font-semibold text-slate-500 transition hover:text-blue-600 sm:text-sm"
          >
            <ArrowLeft size={17} />
            Back to Home
          </Link>

          <div className="flex items-center justify-between gap-3">

            <div className="min-w-0">

              <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-blue-600 sm:text-xs">
                Discover People
              </p>

              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                Explore Companions
              </h1>

              <p className="mt-2 max-w-lg text-xs leading-5 text-slate-500 sm:text-sm">
                Find the right companion for your next
                memorable experience.
              </p>

            </div>

            <div className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 sm:flex">

              <Users size={30} />

            </div>

          </div>

          {/* Search Bar */}

          <div className="mt-5 flex items-center gap-2">

            <div className="relative min-w-0 flex-1">

              <Search
                size={19}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                value={search}
                aria-label="Search companions"
                onChange={(event) => {
                  setSearch(event.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search name, city or activity..."
                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-10 text-sm text-slate-800 outline-none transition placeholder:text-xs placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 sm:h-13 sm:placeholder:text-sm"
              />

              {search && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setSearch("");
                    setCurrentPage(1);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100"
                >
                  <X size={16} />
                </button>
              )}

            </div>

            {/* Mobile Filter Button */}

            <button
              type="button"
              onClick={() => setShowMobileFilters(true)}
              className="relative flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-3.5 text-xs font-semibold text-white transition hover:bg-blue-700 active:scale-95 lg:hidden"
            >

              <SlidersHorizontal size={18} />

              Filters

              {activeFilterCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-blue-600">
                  {activeFilterCount}
                </span>
              )}

            </button>

          </div>

        </div>

      </section>

      {/* ====================================== */}
      {/* MAIN CONTENT */}
      {/* ====================================== */}

      <section className="mx-auto max-w-7xl px-3 py-5 sm:px-6 lg:px-8">

        <div className="flex items-start gap-6">

          {/* ====================================== */}
          {/* DESKTOP SIDEBAR */}
          {/* ====================================== */}

          <aside className="sticky top-5 hidden w-60 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:block xl:w-64">

            <div className="flex items-center justify-between border-b border-slate-100 p-4">

              <div className="flex items-center gap-2">

                <SlidersHorizontal
                  size={17}
                  className="text-blue-600"
                />

                <h2 className="text-sm font-bold text-slate-900">
                  Filters
                </h2>

              </div>

              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-semibold text-blue-600 hover:text-blue-800"
              >
                Reset
              </button>

            </div>

            <div className="max-h-[calc(100dvh-150px)] overflow-y-auto p-4">

              <FilterContent
                filters={filters}
                updateFilter={updateFilter}
                cityOptions={cityOptions}
                invalidPriceRange={invalidPriceRange}
              />

            </div>

          </aside>

          {/* ====================================== */}
          {/* COMPANION RESULTS */}
          {/* ====================================== */}

          <div
            id="companion-results"
            className="min-w-0 flex-1 scroll-mt-20"
          >

            {/* Results Header */}

            <div className="mb-4 flex items-center justify-between gap-2">

              <div className="min-w-0">

                <h2 className="text-base font-extrabold text-slate-900 sm:text-xl">
                  All Companions
                </h2>

                <p className="mt-1 text-[11px] text-slate-500 sm:text-xs">

                  {isInitialLoading
                    ? "Finding companions..."
                    : `${filteredCompanions.length} profiles found`}

                  {!allLoaded &&
                    companions.length > 0 &&
                    !isError &&
                    " · Loading more..."}

                </p>

              </div>

              {/* Sort Dropdown */}

              <div className="relative shrink-0">

                <select
                  value={sortBy}
                  aria-label="Sort companions"
                  onChange={(event) => {
                    setSortBy(event.target.value);
                    setCurrentPage(1);
                  }}
                  className="h-10 max-w-40 appearance-none rounded-xl border border-slate-200 bg-white pl-3 pr-8 text-[11px] font-semibold text-slate-700 outline-none focus:border-blue-500 sm:max-w-none sm:text-xs"
                >

                  {sortOptions.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                    >
                      {option.label}
                    </option>
                  ))}

                </select>

                <ChevronDown
                  size={14}
                  className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500"
                />

              </div>

            </div>

            {/* ====================================== */}
            {/* QUICK GENDER FILTERS */}
            {/* ====================================== */}

            <div className="mb-4 flex gap-2 overflow-x-auto pb-1 scrollbar-none [&::-webkit-scrollbar]:hidden">

              {genderOptions.map((option) => {
                const selected =
                  filters.gender === option.value;

                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      updateFilter("gender", option.value)
                    }
                    className={`shrink-0 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                      selected
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"
                    }`}
                  >

                    {option.label}

                  </button>
                );
              })}

            </div>

            {/* ====================================== */}
            {/* ACTIVE FILTER CHIPS */}
            {/* ====================================== */}

            {hasActiveFilters && (
              <div className="mb-4 flex flex-wrap items-center gap-1.5">

                {search.trim() && (
                  <FilterChip
                    label={`Search: ${search}`}
                    onRemove={() => {
                      setSearch("");
                      setCurrentPage(1);
                    }}
                  />
                )}

                {filters.gender !== "ALL" && (
                  <FilterChip
                    label={
                      genderOptions.find(
                        (item) =>
                          item.value === filters.gender
                      )?.label
                    }
                    onRemove={() =>
                      updateFilter("gender", "ALL")
                    }
                  />
                )}

                {filters.activity !== "ALL" && (
                  <FilterChip
                    label={
                      activityOptions.find(
                        (item) =>
                          item.value === filters.activity
                      )?.label
                    }
                    onRemove={() =>
                      updateFilter("activity", "ALL")
                    }
                  />
                )}

                {filters.city !== "ALL" && (
                  <FilterChip
                    label={filters.city}
                    onRemove={() =>
                      updateFilter("city", "ALL")
                    }
                  />
                )}

                {filters.minPrice !== "" && (
                  <FilterChip
                    label={`Min ₹${filters.minPrice}`}
                    onRemove={() =>
                      updateFilter("minPrice", "")
                    }
                  />
                )}

                {filters.maxPrice !== "" && (
                  <FilterChip
                    label={`Max ₹${filters.maxPrice}`}
                    onRemove={() =>
                      updateFilter("maxPrice", "")
                    }
                  />
                )}

                <button
                  type="button"
                  onClick={clearFilters}
                  className="px-2 py-1.5 text-[11px] font-bold text-red-500 hover:text-red-700"
                >
                  Clear All
                </button>

              </div>
            )}

            {/* Invalid Price Warning */}

            {invalidPriceRange && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-600">
                Maximum price must be greater than or
                equal to minimum price.
              </div>
            )}

            {/* ====================================== */}
            {/* LOADING SKELETONS */}
            {/* ====================================== */}

            {(isInitialLoading ||
              (isLoading && companions.length === 0)) && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">

                {Array.from({ length: 8 }).map(
                  (_, index) => (
                    <SkeletonCard key={index} />
                  )
                )}

              </div>
            )}

            {/* ====================================== */}
            {/* ERROR STATE */}
            {/* ====================================== */}

            {isError && (
              <div className="mb-4 rounded-2xl border border-red-100 bg-white p-6 text-center">

                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500">
                  <RefreshCw size={22} />
                </div>

                <h3 className="mt-3 text-sm font-bold text-slate-900">
                  Unable to load companions
                </h3>

                <p className="mt-2 text-xs text-slate-500">
                  Something went wrong. Please try again.
                </p>

                <button
                  type="button"
                  onClick={() => refetch()}
                  disabled={isFetching}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-50"
                >
                  <RefreshCw
                    size={15}
                    className={
                      isFetching ? "animate-spin" : ""
                    }
                  />
                  Try Again
                </button>

              </div>
            )}

            {/* ====================================== */}
            {/* COMPANION GRID */}
            {/* ====================================== */}

            {paginatedCompanions.length > 0 && (
              <div className="grid grid-cols-2 items-stretch gap-3 min-[480px]:gap-4 sm:grid-cols-3 xl:grid-cols-4">

                {paginatedCompanions.map((companion) => (
                  <CompanionCard
                    key={companion.id}
                    companion={companion}
                  />
                ))}

              </div>
            )}

            {/* ====================================== */}
            {/* EMPTY STATE */}
            {/* ====================================== */}

            {allLoaded &&
              !isError &&
              filteredCompanions.length === 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white px-5 py-12 text-center">

                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-400">

                    <Users size={30} />

                  </div>

                  <h3 className="mt-4 text-lg font-bold text-slate-900">
                    No companions found
                  </h3>

                  <p className="mx-auto mt-2 max-w-xs text-xs leading-6 text-slate-500 sm:text-sm">
                    Try changing your search or filters
                    to discover more companions.
                  </p>

                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-5 rounded-xl bg-blue-600 px-5 py-3 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    Clear All Filters
                  </button>

                </div>
              )}

            {/* Background Loading */}

            {!allLoaded &&
              !isError &&
              companions.length > 0 && (
                <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-500">

                  <Loader2
                    size={15}
                    className="animate-spin text-blue-600"
                  />

                  Loading more companions...

                </div>
              )}

            {/* ====================================== */}
            {/* PAGINATION */}
            {/* ====================================== */}

            {filteredCompanions.length > 0 && (
              <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-3 sm:p-4">

                <p className="mb-3 text-center text-[11px] text-slate-500 sm:text-xs">

                  Showing{" "}

                  <span className="font-semibold text-slate-800">
                    {startIndex + 1}–
                    {Math.min(
                      startIndex + PAGE_SIZE,
                      filteredCompanions.length
                    )}
                  </span>

                  {" "}of{" "}

                  <span className="font-semibold text-slate-800">
                    {filteredCompanions.length}
                  </span>

                  {" "}companions

                </p>

                {totalPages > 1 && (
                  <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">

                    {/* Previous */}

                    <button
                      type="button"
                      aria-label="Previous page"
                      disabled={activePage === 1}
                      onClick={() =>
                        changePage(activePage - 1)
                      }
                      className="flex h-9 items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-600 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40 sm:px-3"
                    >

                      <ChevronLeft size={17} />

                      <span className="hidden sm:inline">
                        Previous
                      </span>

                    </button>

                    {/* First Page */}

                    {visiblePages[0] > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() => changePage(1)}
                          className="flex h-9 w-8 items-center justify-center rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 sm:w-9"
                        >
                          1
                        </button>

                        {visiblePages[0] > 2 && (
                          <span className="text-xs text-slate-400">
                            ...
                          </span>
                        )}
                      </>
                    )}

                    {/* Page Numbers */}

                    {visiblePages.map((page) => (
                      <button
                        key={page}
                        type="button"
                        aria-current={
                          activePage === page
                            ? "page"
                            : undefined
                        }
                        onClick={() => changePage(page)}
                        className={`flex h-9 w-8 items-center justify-center rounded-lg border text-xs font-bold transition sm:w-9 ${
                          activePage === page
                            ? "border-blue-600 bg-blue-600 text-white shadow-sm"
                            : "border-slate-200 bg-white text-slate-600 hover:bg-blue-50"
                        }`}
                      >
                        {page}
                      </button>
                    ))}

                    {/* Last Page */}

                    {visiblePages[visiblePages.length - 1] <
                      totalPages && (
                      <>
                        {visiblePages[
                          visiblePages.length - 1
                        ] < totalPages - 1 && (
                          <span className="text-xs text-slate-400">
                            ...
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            changePage(totalPages)
                          }
                          className="flex h-9 w-8 items-center justify-center rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 sm:w-9"
                        >
                          {totalPages}
                        </button>
                      </>
                    )}

                    {/* Next */}

                    <button
                      type="button"
                      aria-label="Next page"
                      disabled={activePage === totalPages}
                      onClick={() =>
                        changePage(activePage + 1)
                      }
                      className="flex h-9 items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-600 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40 sm:px-3"
                    >

                      <span className="hidden sm:inline">
                        Next
                      </span>

                      <ChevronRight size={17} />

                    </button>

                  </div>
                )}

              </div>
            )}

          </div>

        </div>

      </section>

      {/* ====================================== */}
      {/* MOBILE FILTER BOTTOM SHEET */}
      {/* ====================================== */}

      {showMobileFilters && (
        <div className="fixed inset-0 z-9999 flex items-end justify-center lg:hidden">

          {/* Backdrop */}

          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setShowMobileFilters(false)}
            className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm"
          />

          {/* Filter Sheet */}

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-filter-title"
            className="relative flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl"
          >

            {/* Drag Indicator */}

            <div className="flex justify-center pt-3">

              <div className="h-1 w-10 rounded-full bg-slate-300" />

            </div>

            {/* Modal Header */}

            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">

              <div>

                <h2
                  id="mobile-filter-title"
                  className="text-lg font-extrabold text-slate-900"
                >
                  Filters
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Find your perfect companion
                </p>

              </div>

              <button
                type="button"
                aria-label="Close filters"
                onClick={() =>
                  setShowMobileFilters(false)
                }
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500"
              >
                <X size={20} />
              </button>

            </div>

            {/* Scrollable Filter Content */}

            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">

              <FilterContent
                filters={filters}
                updateFilter={updateFilter}
                cityOptions={cityOptions}
                invalidPriceRange={invalidPriceRange}
              />

            </div>

            {/* Sticky Footer */}

            <div className="grid grid-cols-[1fr_2fr] gap-3 border-t border-slate-100 bg-white px-5 pt-4 pb-[max(16px,env(safe-area-inset-bottom))]">

              <button
                type="button"
                onClick={clearFilters}
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700"
              >
                Reset All
              </button>

              <button
                type="button"
                disabled={invalidPriceRange}
                onClick={() =>
                  setShowMobileFilters(false)
                }
                className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white disabled:opacity-50"
              >

                Show {filteredCompanions.length} Results

                <ArrowRight size={17} />

              </button>

            </div>

          </div>

        </div>
      )}

    </main>
  );
}

// ============================================
// REUSABLE FILTER CONTENT
// ============================================

function FilterContent({
  filters,
  updateFilter,
  cityOptions,
  invalidPriceRange,
}) {
  return (
    <div className="space-y-5">

      {/* Gender */}

      <div>

        <h3 className="mb-3 text-sm font-bold text-slate-900">
          Gender
        </h3>

        <div className="grid grid-cols-2 gap-2">

          {genderOptions.map((option) => {
            const selected =
              filters.gender === option.value;

            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={selected}
                onClick={() =>
                  updateFilter("gender", option.value)
                }
                className={`flex items-center justify-center gap-1 rounded-xl border px-2 py-2.5 text-xs font-semibold transition ${
                  selected
                    ? "border-blue-500 bg-blue-50 text-blue-700"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >

                {selected && <Check size={13} />}

                {option.label}

              </button>
            );
          })}

        </div>

      </div>

      <div className="border-t border-slate-100" />

      {/* Activities */}

      <div>

        <h3 className="mb-3 text-sm font-bold text-slate-900">
          Activities
        </h3>

        <div className="grid grid-cols-2 gap-2">

          {activityOptions.map((option) => {
            const Icon = option.icon;

            const selected =
              filters.activity === option.value;

            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={selected}
                onClick={() =>
                  updateFilter("activity", option.value)
                }
                className={`flex min-w-0 items-center gap-1.5 rounded-xl border px-2.5 py-2.5 text-left text-[11px] font-semibold transition ${
                  selected
                    ? "border-blue-500 bg-blue-50 text-blue-700"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >

                <Icon
                  size={14}
                  className="shrink-0"
                />

                <span className="truncate">
                  {option.label}
                </span>

              </button>
            );
          })}

        </div>

      </div>

      <div className="border-t border-slate-100" />

      {/* Location */}

      <div>

        <h3 className="mb-3 text-sm font-bold text-slate-900">
          Location
        </h3>

        <div className="relative">

          <MapPin
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <select
            value={filters.city}
            aria-label="Filter by city"
            onChange={(event) =>
              updateFilter("city", event.target.value)
            }
            className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-8 text-xs text-slate-700 outline-none focus:border-blue-500"
          >

            <option value="ALL">All Cities</option>

            {cityOptions.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}

          </select>

          <ChevronDown
            size={15}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

        </div>

      </div>

      <div className="border-t border-slate-100" />

      {/* Price Range */}

      <div>

        <h3 className="text-sm font-bold text-slate-900">
          Hourly Price
        </h3>

        <p className="mb-3 mt-1 text-[11px] text-slate-400">
          Set your preferred budget
        </p>

        <div className="grid grid-cols-2 gap-2">

          <div className="min-w-0">

            <label className="mb-1.5 block text-[11px] font-medium text-slate-500">
              Minimum
            </label>

            <div className="relative">

              <IndianRupee
                size={13}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="number"
                min="0"
                step="1"
                aria-label="Minimum hourly price"
                value={filters.minPrice}
                onChange={(event) => {
                  const value = event.target.value;

                  if (value === "" || Number(value) >= 0) {
                    updateFilter("minPrice", value);
                  }
                }}
                placeholder="0"
                className="w-full rounded-xl border border-slate-200 py-3 pl-7 pr-2 text-xs outline-none focus:border-blue-500"
              />

            </div>

          </div>

          <div className="min-w-0">

            <label className="mb-1.5 block text-[11px] font-medium text-slate-500">
              Maximum
            </label>

            <div className="relative">

              <IndianRupee
                size={13}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="number"
                min="0"
                step="1"
                aria-label="Maximum hourly price"
                value={filters.maxPrice}
                onChange={(event) => {
                  const value = event.target.value;

                  if (value === "" || Number(value) >= 0) {
                    updateFilter("maxPrice", value);
                  }
                }}
                placeholder="Any"
                className="w-full rounded-xl border border-slate-200 py-3 pl-7 pr-2 text-xs outline-none focus:border-blue-500"
              />

            </div>

          </div>

        </div>

        {invalidPriceRange && (
          <p className="mt-2 text-[11px] text-red-500">
            Please enter a valid price range.
          </p>
        )}

        {/* Quick Budget Options */}

        <div className="mt-3 flex flex-wrap gap-1.5">

          {[
            { label: "Under ₹500", min: "", max: "500" },
            { label: "₹500–1000", min: "500", max: "1000" },
            { label: "₹1000+", min: "1000", max: "" },
          ].map((option) => {
            const selected =
              filters.minPrice === option.min &&
              filters.maxPrice === option.max;

            return (
              <button
                key={option.label}
                type="button"
                aria-pressed={selected}
                onClick={() => {
                  updateFilter("minPrice", option.min);
                  updateFilter("maxPrice", option.max);
                }}
                className={`rounded-full border px-2.5 py-1.5 text-[10px] font-semibold ${
                  selected
                    ? "border-blue-500 bg-blue-50 text-blue-700"
                    : "border-slate-200 text-slate-500 hover:bg-slate-50"
                }`}
              >

                {option.label}

              </button>
            );
          })}

        </div>

      </div>

    </div>
  );
}

// ============================================
// FILTER CHIP
// ============================================

function FilterChip({ label, onRemove }) {
  return (
    <button
      type="button"
      onClick={onRemove}
      aria-label={`Remove ${label} filter`}
      className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-2.5 py-1.5 text-[10px] font-semibold text-blue-700 transition hover:bg-blue-100 sm:text-xs"
    >

      <span className="truncate">
        {label}
      </span>

      <X
        size={12}
        className="shrink-0"
      />

    </button>
  );
}

// ============================================
// COMPANION CARD
// ============================================

function CompanionCard({ companion }) {
  const user = companion.user || {};

  const [imageFailed, setImageFailed] = useState(false);

  const name = getName(companion);

  const gender = getGender(companion);

  const activities = getActivities(companion);

  const price = getPrice(companion);

  const profilePhoto =
    user.profilePhoto ||
    companion.profilePhoto ||
    null;

  const location =
    [getCity(companion), getState(companion)]
      .filter(Boolean)
      .join(", ") || "Location not specified";

  useEffect(() => {
    setImageFailed(false);
  }, [profilePhoto]);

  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:border-blue-200 hover:shadow-lg">

      {/* ====================================== */}
      {/* PROFILE IMAGE */}
      {/* ====================================== */}

      <Link
        href={`/buddy/${companion.id}`}
        className="relative block aspect-4/5 overflow-hidden bg-slate-100"
      >

        {profilePhoto && !imageFailed ? (
          <img
            src={profilePhoto}
            alt={name}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-linear-to-br from-blue-100 to-indigo-100">

            <UserRound
              size={48}
              strokeWidth={1.3}
              className="text-blue-300"
            />

          </div>
        )}

        {/* Gradient */}

        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/80 via-black/5 to-transparent" />

        {/* Profile Status */}

        <div className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-1 text-[9px] font-bold text-emerald-700 shadow-sm sm:text-[10px]">

          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />

          Listed

        </div>

        {/* Gender */}

        {gender && (
          <span className="absolute right-2 top-2 rounded-full bg-black/30 px-2 py-1 text-[9px] font-semibold capitalize text-white backdrop-blur-sm sm:text-[10px]">

            {gender
              .replaceAll("_", " ")
              .toLowerCase()}

          </span>
        )}

        {/* Name and Location */}

        <div className="absolute inset-x-0 bottom-0 p-2.5 sm:p-3.5">

          <h3 className="truncate text-sm font-extrabold text-white sm:text-lg">

            {name}

          </h3>

          <div className="mt-1 flex min-w-0 items-center gap-1 text-[10px] text-white/80 sm:text-xs">

            <MapPin
              size={12}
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

      <div className="flex flex-1 flex-col p-2.5 sm:p-3.5">

        {/* Pricing */}

        <div className="flex flex-wrap items-baseline justify-between gap-1">

          <span className="text-[10px] font-medium text-slate-400 sm:text-xs">
            Hourly rate
          </span>

          <div className="flex items-baseline gap-0.5">

            <span className="text-base font-extrabold text-blue-600 sm:text-xl">

              ₹{formatPrice(price)}

            </span>

            <span className="text-[9px] text-slate-400 sm:text-[10px]">
              /hr
            </span>

          </div>

        </div>

        {/* Bio */}

        <p className="mt-2 line-clamp-2 min-h-8 text-[10px] leading-4 text-slate-500 sm:min-h-10 sm:text-xs sm:leading-5">

          {companion.bio ||
            "Discover more about this companion."}

        </p>

        {/* Activities */}

        <div className="mb-3 mt-2.5 flex min-h-6 flex-wrap items-center gap-1">

          {activities.slice(0, 2).map((activity) => {
            const option = activityOptions.find(
              (item) => item.value === activity
            );

            const Icon = option?.icon || Sparkles;

            return (
              <span
                key={activity}
                className="inline-flex max-w-full items-center gap-1 rounded-full bg-blue-50 px-1.5 py-1 text-[9px] font-semibold capitalize text-blue-700 sm:px-2.5 sm:text-[10px]"
              >

                <Icon
                  size={11}
                  className="shrink-0"
                />

                <span className="truncate">

                  {option?.label ||
                    activity
                      .replaceAll("_", " ")
                      .toLowerCase()}

                </span>

              </span>
            );
          })}

          {activities.length > 2 && (
            <span className="rounded-full bg-slate-100 px-1.5 py-1 text-[9px] font-semibold text-slate-500 sm:text-[10px]">

              +{activities.length - 2}

            </span>
          )}

        </div>

        {/* View Profile Button */}

        <Link
          href={`/buddy/${companion.id}`}
          className="mt-auto flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-2 py-2.5 text-[11px] font-bold text-white transition hover:bg-blue-700 active:scale-[0.98] sm:min-h-11 sm:text-xs"
        >

          View Profile

          <ArrowRight
            size={14}
            className="shrink-0"
          />

        </Link>

      </div>

    </article>
  );
}

// ============================================
// SKELETON CARD
// ============================================

function SkeletonCard() {
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl border border-slate-100 bg-white">

      <div className="aspect-4/5 bg-slate-200" />

      <div className="space-y-3 p-3">

        <div className="h-4 w-3/4 rounded bg-slate-200" />

        <div className="h-3 w-1/2 rounded bg-slate-100" />

        <div className="h-3 w-full rounded bg-slate-100" />

        <div className="h-3 w-4/5 rounded bg-slate-100" />

        <div className="flex gap-2">

          <div className="h-5 w-12 rounded-full bg-slate-100" />

          <div className="h-5 w-12 rounded-full bg-slate-100" />

        </div>

        <div className="h-10 rounded-xl bg-slate-200" />

      </div>

    </div>
  );
}
