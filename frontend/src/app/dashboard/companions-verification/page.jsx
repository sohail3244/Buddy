
"use client";

import { useState } from "react";
import {
  useAdminCompanionProfiles,
  useAdminCompanionProfileById,
  useUpdateCompanionProfileStatus,
} from "@/hooks/useCompanion";

import {
  Search,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  MapPin,
  Languages,
  Heart,
  IndianRupee,
  UserRound,
  X,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Image as ImageIcon,
} from "lucide-react";

// ============================================
// CONSTANTS
// ============================================

const STATUS_OPTIONS = [
  { label: "All Status", value: "ALL" },
  { label: "Pending", value: "PENDING" },
  { label: "Approved", value: "APPROVED" },
  { label: "Rejected", value: "REJECTED" },
  { label: "Draft", value: "DRAFT" },
  { label: "Suspended", value: "SUSPENDED" },
];

const getStatusStyle = (status) => {
  const styles = {
    PENDING: "bg-amber-50 text-amber-700 border-amber-200",
    APPROVED: "bg-green-50 text-green-700 border-green-200",
    REJECTED: "bg-red-50 text-red-700 border-red-200",
    DRAFT: "bg-gray-100 text-gray-600 border-gray-200",
    SUSPENDED: "bg-orange-50 text-orange-700 border-orange-200",
  };

  return styles[status] || "bg-gray-100 text-gray-600 border-gray-200";
};

const formatDate = (date) => {
  if (!date) return "N/A";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getImageUrl = (image) => {
  if (typeof image === "string") return image;

  return image?.url || image?.imageUrl || image?.fileUrl || "";
};

const getErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Something went wrong. Please try again."
  );
};

// ============================================
// MAIN PAGE
// ============================================

export default function CompanionVerificationPage() {
  const [page, setPage] = useState(1);
  const [limit] = useState(10);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("PENDING");

  const [selectedId, setSelectedId] = useState(null);

  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [rejectProfileId, setRejectProfileId] = useState(null);

  const [notice, setNotice] = useState(null);

  // ============================================
  // API PARAMS
  // ============================================

  const queryParams = {
    page,
    limit,
    search: search.trim(),
    ...(status !== "ALL" && { status }),
    sortBy: "createdAt",
    sortOrder: "desc",
  };

  // ============================================
  // API HOOKS
  // ============================================

  const {
    data: listResponse,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useAdminCompanionProfiles(queryParams);

  const {
    data: detailResponse,
    isLoading: detailLoading,
    isError: detailError,
  } = useAdminCompanionProfileById(selectedId);

  const updateStatusMutation = useUpdateCompanionProfileStatus();

  // Backend response:
  // data: { profiles, pagination }

  const profiles = listResponse?.data?.profiles || [];

  const pagination = listResponse?.data?.pagination || {
    total: 0,
    page: 1,
    limit,
    totalPages: 1,
    hasNextPage: false,
    hasPreviousPage: false,
  };

  // Backend response:
  // data: { profile }

  const selectedProfile = detailResponse?.data?.profile;

  // ============================================
  // HANDLERS
  // ============================================

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
    setNotice(null);
  };

  const handleStatusChange = (value) => {
    setStatus(value);
    setPage(1);
    setNotice(null);
  };

  const handleApprove = (profileId) => {
    setNotice(null);

    updateStatusMutation.mutate(
      {
        id: profileId,
        status: "APPROVED",
      },
      {
        onSuccess: () => {
          setNotice({
            type: "success",
            message: "Companion profile approved successfully.",
          });
        },
        onError: (error) => {
          setNotice({
            type: "error",
            message: getErrorMessage(error),
          });
        },
      }
    );
  };

  const openRejectModal = (profileId) => {
    setRejectProfileId(profileId);
    setRejectionReason("");
    setShowRejectModal(true);
    setNotice(null);
  };

  const handleReject = (e) => {
    e.preventDefault();

    if (!rejectionReason.trim()) {
      setNotice({
        type: "error",
        message: "Please enter a rejection reason.",
      });

      return;
    }

    updateStatusMutation.mutate(
      {
        id: rejectProfileId,
        status: "REJECTED",
        rejectionReason: rejectionReason.trim(),
      },
      {
        onSuccess: () => {
          setShowRejectModal(false);
          setRejectionReason("");
          setRejectProfileId(null);

          setNotice({
            type: "success",
            message: "Companion profile rejected successfully.",
          });
        },
        onError: (error) => {
          setNotice({
            type: "error",
            message: getErrorMessage(error),
          });
        },
      }
    );
  };

  const closeDetailModal = () => {
    setSelectedId(null);
  };

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">

      {/* PAGE HEADER */}

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Companion Verification
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Review, approve or reject companion profiles.
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={isFetching ? "animate-spin" : ""}
          />
          Refresh
        </button>

      </div>

      {/* NOTICE */}

      {notice && (
        <div
          className={`mb-5 flex items-center justify-between gap-3 rounded-lg border p-4 text-sm ${
            notice.type === "success"
              ? "border-green-200 bg-green-50 text-green-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          <span>{notice.message}</span>

          <button
            type="button"
            onClick={() => setNotice(null)}
            className="shrink-0"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* FILTERS */}

      <div className="mb-6 rounded-xl border border-gray-200 bg-white p-4">

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

          {/* SEARCH */}

          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search by name, city or state..."
              className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* STATUS FILTER */}

          <select
            value={status}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="w-full rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

        </div>

      </div>

      {/* PROFILE LIST */}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">

        {/* TABLE HEADER */}

        <div className="flex flex-col gap-2 border-b border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">

          <h2 className="font-semibold text-gray-900">
            Companion Profiles
          </h2>

          <p className="text-sm text-gray-500">
            Total: {pagination.total || 0} profiles
          </p>

        </div>

        {/* LOADING */}

        {isLoading && (
          <div className="flex min-h-60 items-center justify-center">
            <div className="flex items-center gap-3 text-gray-500">
              <RefreshCw size={20} className="animate-spin" />
              Loading companion profiles...
            </div>
          </div>
        )}

        {/* ERROR */}

        {isError && !isLoading && (
          <div className="flex min-h-60 flex-col items-center justify-center gap-3 p-6 text-center">

            <XCircle size={35} className="text-red-500" />

            <p className="text-sm text-red-600">
              {getErrorMessage(error)}
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Try Again
            </button>

          </div>
        )}

        {/* EMPTY STATE */}

        {!isLoading && !isError && profiles.length === 0 && (
          <div className="flex min-h-60 flex-col items-center justify-center p-6 text-center">

            <UserRound size={40} className="mb-3 text-gray-300" />

            <h3 className="font-semibold text-gray-800">
              No companion profiles found
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              No profiles match your selected filters.
            </p>

          </div>
        )}

        {/* TABLE */}

        {!isLoading && !isError && profiles.length > 0 && (
          <>
            <div className="overflow-x-auto">

              <table className="w-full min-w-225 text-left">

                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">
                      Companion
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Location
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Hourly Rate
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Submitted
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Status
                    </th>

                    <th className="px-5 py-4 text-center font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">

                  {profiles.map((profile) => {
                    const user = profile.user || {};

                    const photo = getImageUrl(user.profilePhoto);

                    return (
                      <tr
                        key={profile.id}
                        className="transition hover:bg-gray-50"
                      >

                        {/* COMPANION */}

                        <td className="px-5 py-4">

                          <div className="flex items-center gap-3">

                            {photo ? (
                              <img
                                src={photo}
                                alt={user.name || "Companion"}
                                className="h-11 w-11 rounded-full border border-gray-200 object-cover"
                              />
                            ) : (
                              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                                <UserRound size={20} />
                              </div>
                            )}

                            <div>
                              <p className="font-semibold text-gray-900">
                                {user.name || "Unknown"}
                              </p>

                              <p className="mt-0.5 text-xs text-gray-500">
                                {user.email || "No email"}
                              </p>
                            </div>

                          </div>

                        </td>

                        {/* LOCATION */}

                        <td className="px-5 py-4">

                          <div className="flex items-center gap-1.5 text-sm text-gray-600">
                            <MapPin size={15} className="text-gray-400" />

                            {[user.city, user.state]
                              .filter(Boolean)
                              .join(", ") || "N/A"}
                          </div>

                        </td>

                        {/* RATE */}

                        <td className="px-5 py-4">

                          <div className="flex items-center gap-1 text-sm font-medium text-gray-800">
                            <IndianRupee size={14} />
                            {Number(profile.hourlyRate || 0).toLocaleString("en-IN")}
                            <span className="text-xs font-normal text-gray-500">
                              /hr
                            </span>
                          </div>

                        </td>

                        {/* SUBMITTED */}

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {formatDate(profile.submittedAt)}
                        </td>

                        {/* STATUS */}

                        <td className="px-5 py-4">

                          <span
                            className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyle(
                              profile.status
                            )}`}
                          >
                            {profile.status}
                          </span>

                        </td>

                        {/* ACTIONS */}

                        <td className="px-5 py-4">

                          <div className="flex items-center justify-center gap-2">

                            <button
                              type="button"
                              onClick={() => setSelectedId(profile.id)}
                              title="View Details"
                              className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                            >
                              <Eye size={17} />
                            </button>

                            {profile.status === "PENDING" && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleApprove(profile.id)}
                                  disabled={updateStatusMutation.isPending}
                                  title="Approve"
                                  className="rounded-lg border border-green-200 p-2 text-green-600 transition hover:bg-green-50 disabled:opacity-50"
                                >
                                  <CheckCircle size={17} />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => openRejectModal(profile.id)}
                                  disabled={updateStatusMutation.isPending}
                                  title="Reject"
                                  className="rounded-lg border border-red-200 p-2 text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                                >
                                  <XCircle size={17} />
                                </button>
                              </>
                            )}

                          </div>

                        </td>

                      </tr>
                    );
                  })}

                </tbody>

              </table>

            </div>

            {/* PAGINATION */}

            <div className="flex flex-col gap-3 border-t border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">

              <p className="text-sm text-gray-500">
                Page {pagination.page || page} of {pagination.totalPages || 1}
              </p>

              <div className="flex items-center gap-2">

                <button
                  type="button"
                  disabled={!pagination.hasPreviousPage || isFetching}
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <button
                  type="button"
                  disabled={!pagination.hasNextPage || isFetching}
                  onClick={() => setPage((prev) => prev + 1)}
                  className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={16} />
                </button>

              </div>

            </div>

          </>
        )}

      </div>

      {/* ============================================
          PROFILE DETAILS MODAL
      ============================================ */}

      {selectedId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6"
          onClick={closeDetailModal}
        >

          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >

            {/* MODAL HEADER */}

            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-5 py-4">

              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Companion Details
                </h2>

                <p className="text-xs text-gray-500">
                  Review complete companion information
                </p>
              </div>

              <button
                type="button"
                onClick={closeDetailModal}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>

            </div>

            {/* DETAIL LOADING */}

            {detailLoading && (
              <div className="flex min-h-60 items-center justify-center gap-3 text-gray-500">
                <RefreshCw size={20} className="animate-spin" />
                Loading profile details...
              </div>
            )}

            {/* DETAIL ERROR */}

            {detailError && (
              <div className="p-8 text-center text-sm text-red-600">
                Unable to load companion details.
              </div>
            )}

            {/* PROFILE CONTENT */}

            {!detailLoading && !detailError && selectedProfile && (
              <div className="space-y-6 p-5">

                {/* BASIC INFORMATION */}

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">

                  {getImageUrl(selectedProfile.user?.profilePhoto) ? (
                    <img
                      src={getImageUrl(selectedProfile.user.profilePhoto)}
                      alt={selectedProfile.user?.name || "Companion"}
                      className="h-24 w-24 rounded-xl border border-gray-200 object-cover"
                    />
                  ) : (
                    <div className="flex h-24 w-24 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <UserRound size={35} />
                    </div>
                  )}

                  <div className="flex-1">

                    <h3 className="text-xl font-bold text-gray-900">
                      {selectedProfile.user?.name || "Unknown"}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      {selectedProfile.user?.email || "No email"}
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      {selectedProfile.user?.phone || "No phone number"}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2">

                      <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyle(selectedProfile.status)}`}>
                        {selectedProfile.status}
                      </span>

                      {selectedProfile.user?.gender && (
                        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600">
                          {selectedProfile.user.gender}
                        </span>
                      )}

                    </div>

                  </div>

                </div>

                {/* LOCATION */}

                <div className="rounded-xl border border-gray-200 p-4">

                  <h4 className="mb-3 font-semibold text-gray-900">
                    Personal Information
                  </h4>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                    <InfoItem
                      label="City"
                      value={selectedProfile.user?.city}
                    />

                    <InfoItem
                      label="State"
                      value={selectedProfile.user?.state}
                    />

                    <InfoItem
                      label="Profile Created"
                      value={formatDate(selectedProfile.createdAt)}
                    />

                    <InfoItem
                      label="Submitted For Review"
                      value={formatDate(selectedProfile.submittedAt)}
                    />

                  </div>

                </div>

                {/* BIO */}

                <div className="rounded-xl border border-gray-200 p-4">

                  <h4 className="mb-2 font-semibold text-gray-900">
                    About Companion
                  </h4>

                  <p className="whitespace-pre-wrap text-sm leading-6 text-gray-600">
                    {selectedProfile.bio || "No bio available."}
                  </p>

                </div>

                {/* HOURLY RATE */}

                <div className="rounded-xl border border-gray-200 p-4">

                  <h4 className="mb-2 font-semibold text-gray-900">
                    Hourly Rate
                  </h4>

                  <p className="flex items-center gap-1 text-lg font-bold text-gray-900">
                    <IndianRupee size={19} />
                    {Number(selectedProfile.hourlyRate || 0).toLocaleString("en-IN")}
                    <span className="text-sm font-normal text-gray-500">
                      / hour
                    </span>
                  </p>

                </div>

                {/* LANGUAGES */}

                <DetailList
                  title="Languages"
                  icon={<Languages size={18} />}
                  items={selectedProfile.languages}
                />

                {/* INTERESTS */}

                <DetailList
                  title="Interests"
                  icon={<Heart size={18} />}
                  items={selectedProfile.interests}
                />

                {/* ACTIVITIES */}

                <DetailList
                  title="Activities"
                  icon={<UserRound size={18} />}
                  items={selectedProfile.activities}
                />

                {/* GALLERY */}

                <div className="rounded-xl border border-gray-200 p-4">

                  <div className="mb-3 flex items-center gap-2">
                    <ImageIcon size={18} className="text-gray-500" />

                    <h4 className="font-semibold text-gray-900">
                      Gallery Photos
                    </h4>
                  </div>

                  {Array.isArray(selectedProfile.user?.galleryPhotos) &&
                  selectedProfile.user.galleryPhotos.length > 0 ? (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">

                      {selectedProfile.user.galleryPhotos.map((image, index) => {
                        const imageUrl = getImageUrl(image);

                        if (!imageUrl) return null;

                        return (
                          <img
                            key={index}
                            src={imageUrl}
                            alt={`Gallery ${index + 1}`}
                            className="h-36 w-full rounded-lg border border-gray-200 object-cover"
                          />
                        );
                      })}

                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">
                      No gallery photos available.
                    </p>
                  )}

                </div>

                {/* REJECTION REASON */}

                {selectedProfile.rejectionReason && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-4">

                    <h4 className="mb-2 font-semibold text-red-700">
                      Rejection Reason
                    </h4>

                    <p className="text-sm text-red-600">
                      {selectedProfile.rejectionReason}
                    </p>

                  </div>
                )}

                {/* REVIEW ACTIONS */}

                {selectedProfile.status === "PENDING" && (
                  <div className="flex flex-col gap-3 border-t border-gray-200 pt-5 sm:flex-row">

                    <button
                      type="button"
                      onClick={() => handleApprove(selectedProfile.id)}
                      disabled={updateStatusMutation.isPending}
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-50"
                    >
                      <CheckCircle size={18} />
                      {updateStatusMutation.isPending
                        ? "Processing..."
                        : "Approve Profile"}
                    </button>

                    <button
                      type="button"
                      onClick={() => openRejectModal(selectedProfile.id)}
                      disabled={updateStatusMutation.isPending}
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      <XCircle size={18} />
                      Reject Profile
                    </button>

                  </div>
                )}

              </div>
            )}

          </div>

        </div>
      )}

      {/* ============================================
          REJECTION MODAL
      ============================================ */}

      {showRejectModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 p-4">

          <form
            onSubmit={handleReject}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >

            <div className="mb-4 flex items-center justify-between">

              <h2 className="text-lg font-bold text-gray-900">
                Reject Companion Profile
              </h2>

              <button
                type="button"
                onClick={() => setShowRejectModal(false)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={19} />
              </button>

            </div>

            <p className="mb-4 text-sm text-gray-500">
              Please provide a reason for rejecting this companion profile.
              This reason will be saved in the profile.
            </p>

            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Enter rejection reason..."
              rows={5}
              required
              className="w-full resize-none rounded-lg border border-gray-200 p-3 text-sm outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100"
            />

            <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row">

              <button
                type="button"
                onClick={() => setShowRejectModal(false)}
                disabled={updateStatusMutation.isPending}
                className="flex-1 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={
                  updateStatusMutation.isPending ||
                  !rejectionReason.trim()
                }
                className="flex-1 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {updateStatusMutation.isPending
                  ? "Rejecting..."
                  : "Confirm Rejection"}
              </button>

            </div>

          </form>

        </div>
      )}

    </div>
  );
}

// ============================================
// REUSABLE COMPONENTS
// ============================================

function InfoItem({ label, value }) {
  return (
    <div>
      <p className="text-xs text-gray-500">{label}</p>
      <p className="mt-1 text-sm font-medium text-gray-800">
        {value || "N/A"}
      </p>
    </div>
  );
}

function DetailList({ title, icon, items }) {
  const values = Array.isArray(items) ? items : [];

  return (
    <div className="rounded-xl border border-gray-200 p-4">

      <div className="mb-3 flex items-center gap-2 text-gray-800">
        <span className="text-gray-500">{icon}</span>
        <h4 className="font-semibold">{title}</h4>
      </div>

      {values.length > 0 ? (
        <div className="flex flex-wrap gap-2">

          {values.map((item, index) => (
            <span
              key={`${item}-${index}`}
              className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700"
            >
              {item}
            </span>
          ))}

        </div>
      ) : (
        <p className="text-sm text-gray-500">
          No {title.toLowerCase()} added.
        </p>
      )}

    </div>
  );
}
