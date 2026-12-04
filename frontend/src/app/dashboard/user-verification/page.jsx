
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePendingVerifications } from "@/hooks/useAuth";

const tabs = [
  { label: "Pending", value: "PENDING" },
  { label: "Approved", value: "APPROVED" },
  { label: "Rejected", value: "REJECTED" },
  { label: "All Users", value: "ALL" },
];

export default function Page() {
  const [status, setStatus] = useState("PENDING");

  const {
    data: verificationData,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = usePendingVerifications(status);

  const users = verificationData?.data?.users || [];

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusStyle = (value) => {
    switch (value) {
      case "APPROVED":
        return "bg-green-100 text-green-700";
      case "REJECTED":
        return "bg-red-100 text-red-700";
      default:
        return "bg-amber-100 text-amber-700";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Page Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              User Verification
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Review and manage customer identity verification requests.
            </p>
          </div>

          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            {isFetching ? "Refreshing..." : "Refresh List"}
          </button>
        </div>

        {/* Status Tabs */}
        <div className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setStatus(tab.value)}
              className={`rounded-lg px-5 py-2.5 text-sm font-medium transition ${
                status === tab.value
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Current Status Summary */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            {tabs.find((tab) => tab.value === status)?.label} Customers
          </p>

          <h2 className="mt-2 text-3xl font-bold text-slate-800">
            {users.length}
          </h2>
        </div>

        {/* Error */}
        {isError && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error?.response?.data?.message ||
              "Unable to fetch customer verifications."}
          </div>
        )}

        {/* Customer Table */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="font-semibold text-slate-800">
              {tabs.find((tab) => tab.value === status)?.label} Customer Requests
            </h2>
          </div>

          {isLoading ? (
            <div className="p-10 text-center text-slate-500">
              Loading customers...
            </div>
          ) : users.length === 0 ? (
            <div className="p-10 text-center">
              <p className="font-medium text-slate-700">
                No {status === "ALL" ? "" : status.toLowerCase()} customers found
              </p>
              <p className="mt-1 text-sm text-slate-500">
                There are no customer records in this category.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-187.5 text-left">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Customer</th>
                    <th className="px-5 py-4">Email</th>
                    <th className="px-5 py-4">Mobile</th>
                    <th className="px-5 py-4">Registered</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-slate-50">
                      {/* Customer */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {user.profilePhoto ? (
                            <img
                              src={user.profilePhoto}
                              alt="Customer"
                              className="h-10 w-10 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 font-semibold text-slate-500">
                              {(user.firstName || user.name || "U")
                                .charAt(0)
                                .toUpperCase()}
                            </div>
                          )}

                          <span className="font-medium text-slate-800">
                            {`${user.firstName || ""} ${user.lastName || ""}`.trim() ||
                              user.name ||
                              "N/A"}
                          </span>
                        </div>
                      </td>

                      {/* Email */}
                      <td className="px-5 py-4 text-sm text-slate-600">
                        {user.email || "N/A"}
                      </td>

                      {/* Mobile */}
                      <td className="px-5 py-4 text-sm text-slate-600">
                        {user.mobileNumber || "N/A"}
                      </td>

                      {/* Registered */}
                      <td className="px-5 py-4 text-sm text-slate-600">
                        {formatDate(user.createdAt)}
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(
                            user.verificationStatus
                          )}`}
                        >
                          {user.verificationStatus || "PENDING"}
                        </span>
                      </td>

                      {/* Action */}
                      <td className="px-5 py-4">
                        <Link
                          href={`/dashboard/user-verification/${user.id}`}
                          className="inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                        >
                          View Details
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
