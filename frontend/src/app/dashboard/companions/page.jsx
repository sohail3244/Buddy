
"use client";

import { useState } from "react";
import Link from "next/link";
import { useAdminCompanionProfiles } from "@/hooks/useCompanion";

const getCompanions = (response) => {
  if (Array.isArray(response)) return response;

  return (
    response?.companions ||
    response?.profiles ||
    response?.companionProfiles ||
    response?.items ||
    []
  );
};

const getCustomerName = (companion) => {
  return (
    companion?.user?.name ||
    companion?.user?.firstName && [
      companion.user.firstName,
      companion.user.lastName,
    ].filter(Boolean).join(" ") ||
    companion?.name ||
    companion?.firstName ||
    "Unnamed Companion"
  );
};

export default function AdminCompanionsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");

  const { data, isLoading, isError, error } =
    useAdminCompanionProfiles({
      page,
      limit: 10,
      search,
      status: status === "ALL" ? undefined : status,
    });

  const response = data?.data;
  const companions = getCompanions(response);

  const pagination =
    response?.pagination || data?.pagination;

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Companions
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          View and manage all companion profiles.
        </p>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search companions..."
          className="w-full rounded-lg border px-4 py-2 outline-none focus:border-blue-500"
        />

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border px-4 py-2 outline-none focus:border-blue-500"
        >
          <option value="ALL">All Statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
          <option value="SUSPENDED">Suspended</option>
        </select>
      </div>

      {/* Companion List */}
      <div className="overflow-hidden rounded-xl border bg-white">
        {isLoading ? (
          <div className="p-10 text-center text-gray-500">
            Loading companions...
          </div>
        ) : isError ? (
          <div className="p-8 text-center text-red-600">
            {error?.response?.data?.message ||
              "Unable to fetch companions."}
          </div>
        ) : companions.length === 0 ? (
          <div className="p-10 text-center text-gray-500">
            No companions found.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-212.5 text-left text-sm">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="p-4">Companion</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Mobile</th>
                    <th className="p-4">Location</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {companions.map((companion) => {
                    const user = companion.user || {};
                    const name = getCustomerName(companion);

                    const photo =
                      companion.profilePhoto ||
                      companion.profileImage ||
                      user.profilePhoto;

                    const email = companion.email || user.email;
                    const mobile =
                      companion.mobileNumber ||
                      companion.phone ||
                      user.mobileNumber ||
                      user.phone;

                    const city = companion.city || user.city;
                    const state = companion.state || user.state;

                    return (
                      <tr key={companion.id} className="hover:bg-gray-50">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            {photo ? (
                              <img
                                src={photo}
                                alt={name}
                                className="h-11 w-11 rounded-full object-cover"
                              />
                            ) : (
                              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-100 font-bold text-gray-600">
                                {name.charAt(0)}
                              </div>
                            )}

                            <div>
                              <p className="font-semibold text-gray-900">
                                {name}
                              </p>
                              <p className="text-xs text-gray-500">
                                ID: {companion.id}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="p-4">
                          {email || "N/A"}
                        </td>

                        <td className="p-4">
                          {mobile || "N/A"}
                        </td>

                        <td className="p-4">
                          {[city, state].filter(Boolean).join(", ") || "N/A"}
                        </td>

                        <td className="p-4">
                          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
                            {companion.status || "N/A"}
                          </span>
                        </td>

                        <td className="p-4">
                          <Link
                            href={`/dashboard/companions/${companion.id}`}
                            className="inline-block rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                          >
                            View
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {pagination?.totalPages > 1 && (
              <div className="flex items-center justify-between border-t p-4">
                <span className="text-sm text-gray-500">
                  Page {pagination.page || page} of{" "}
                  {pagination.totalPages}
                </span>

                <div className="flex gap-2">
                  <button
                    disabled={page <= 1}
                    onClick={() => setPage((current) => current - 1)}
                    className="rounded-lg border px-3 py-2 text-sm disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <button
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage((current) => current + 1)}
                    className="rounded-lg border px-3 py-2 text-sm disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
