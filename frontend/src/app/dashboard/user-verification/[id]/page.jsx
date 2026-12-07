
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

import {
    useVerificationDetails,
    useUpdateVerificationStatus,
} from "@/hooks/useAuth";

export default function Page() {
    const params = useParams();
    const router = useRouter();

    const userId = params?.id;
    const [rejectionReason, setRejectionReason] = useState("");
    // Fetch customer details using URL ID
    const {
        data: detailsData,
        isLoading,
        isError,
        error,
    } = useVerificationDetails(userId);

    // Approve / Reject mutation
    const {
        mutateAsync: updateVerification,
        isPending: isUpdating,
    } = useUpdateVerificationStatus();

    const user = detailsData?.data?.user || null;

    const formatDate = (date) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    const formatDateTime = (date) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const formatAmount = (amount, currency = "INR") => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency,
            maximumFractionDigits: 2,
        }).format(Number(amount || 0) / 100);
    };

    const handleVerification = async (status) => {
        if (!userId || !user) return;

        if (status === "REJECTED" && !rejectionReason.trim()) {
            window.alert("Please enter a rejection reason.");
            return;
        }

        const action = status === "APPROVED" ? "approve" : "reject";

        const confirmed = window.confirm(
            `Are you sure you want to ${action} this customer?`
        );

        if (!confirmed) return;

        try {
            await updateVerification({
                userId,
                status,
                rejectionReason:
                    status === "REJECTED" ? rejectionReason.trim() : null,
            });

            router.push("/dashboard/user-verification");
        } catch (err) {
            console.error("Verification update failed:", err);
            window.alert(
                err?.response?.data?.message ||
                "Unable to update customer verification."
            );
        }
    };

    if (isLoading) {
        return (
            <div className="flex min-h-100 items-center justify-center bg-slate-50">
                <p className="text-sm text-slate-500">
                    Loading customer details...
                </p>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="min-h-screen bg-slate-50 p-6">
                <div className="mx-auto max-w-5xl rounded-xl border border-red-200 bg-red-50 p-5">
                    <p className="font-medium text-red-600">
                        {error?.response?.data?.message ||
                            "Unable to fetch customer details."}
                    </p>

                    <Link
                        href="/dashboard/user-verification"
                        className="mt-4 inline-block text-sm font-medium text-blue-600 hover:underline"
                    >
                        Back to User Verification
                    </Link>
                </div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="min-h-screen bg-slate-50 p-6">
                <div className="mx-auto max-w-5xl rounded-xl border border-slate-200 bg-white p-8 text-center">
                    <p className="font-medium text-slate-700">
                        Customer not found.
                    </p>

                    <Link
                        href="/dashboard/user-verification"
                        className="mt-4 inline-block text-sm font-medium text-blue-600 hover:underline"
                    >
                        Back to User Verification
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 p-4 md:p-6">
            <div className="mx-auto max-w-6xl space-y-6">

                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <Link
                            href="/dashboard/user-verification"
                            className="mb-3 inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-700"
                        >
                            ← Back to User Verification
                        </Link>

                        <h1 className="text-2xl font-bold text-slate-800">
                            Customer Verification Details
                        </h1>

                        <p className="mt-1 text-sm text-slate-500">
                            Review customer information and identity verification selfie.
                        </p>
                    </div>

                    <span
                        className={`w-fit rounded-full px-4 py-2 text-sm font-semibold ${user.verificationStatus === "APPROVED"
                                ? "bg-green-100 text-green-700"
                                : user.verificationStatus === "REJECTED"
                                    ? "bg-red-100 text-red-700"
                                    : "bg-amber-100 text-amber-700"
                            }`}
                    >
                        {user.verificationStatus || "PENDING"}
                    </span>
                </div>

                {/* Personal Information */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h2 className="mb-5 text-lg font-semibold text-slate-800">
                        Personal Information
                    </h2>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <Detail
                            label="First Name"
                            value={user.firstName}
                        />

                        <Detail
                            label="Last Name"
                            value={user.lastName}
                        />

                        <Detail
                            label="Email"
                            value={user.email}
                        />

                        <Detail
                            label="Mobile Number"
                            value={user.mobileNumber}
                        />

                        <Detail
                            label="Gender"
                            value={user.gender}
                        />

                        <Detail
                            label="Date of Birth"
                            value={formatDate(user.dateOfBirth)}
                        />

                        <Detail
                            label="State"
                            value={user.state}
                        />

                        <Detail
                            label="City"
                            value={user.city}
                        />

                        <Detail
                            label="Registered On"
                            value={formatDate(user.createdAt)}
                        />

                        <Detail
                            label="Verification Status"
                            value={user.verificationStatus}
                        />
                    </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h2 className="mb-5 text-lg font-semibold text-slate-800">
                        Registration Payment
                    </h2>

                    {user.registrationPayments?.length > 0 ? (
                        <div className="space-y-4">
                            {user.registrationPayments.map((payment) => (
                                <div
                                    key={payment.id}
                                    className="grid grid-cols-1 gap-4 rounded-lg bg-slate-50 p-4 sm:grid-cols-2 lg:grid-cols-3"
                                >
                                    <Detail
                                        label="Amount"
                                        value={formatAmount(payment.amount, payment.currency)}
                                    />
                                    <Detail label="Status" value={payment.status} />
                                    <Detail
                                        label="Payment Date"
                                        value={formatDateTime(payment.updatedAt)}
                                    />
                                    <Detail
                                        label="Razorpay Order ID"
                                        value={payment.razorpayOrderId}
                                    />
                                    <Detail
                                        label="Razorpay Payment ID"
                                        value={payment.razorpayPaymentId}
                                    />
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
                            No registration payment details found.
                        </p>
                    )}
                </div>

                {user.verificationStatus === "REJECTED" && (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-5">
                        <h2 className="font-semibold text-red-700">
                            Rejection Reason
                        </h2>

                        <p className="mt-2 text-sm text-red-600">
                            {user.rejectionReason || "No rejection reason provided."}
                        </p>
                    </div>
                )}

                {/* Profile Photo */}
                {user.profilePhoto && (
                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                        <h2 className="mb-4 text-lg font-semibold text-slate-800">
                            Profile Photo
                        </h2>

                        <img
                            src={user.profilePhoto}
                            alt="Customer profile"
                            className="h-48 w-48 rounded-xl border border-slate-200 object-cover"
                        />
                    </div>
                )}

                {/* Gallery Photos */}
                {user.galleryPhotos?.length > 0 && (
                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                        <h2 className="mb-4 text-lg font-semibold text-slate-800">
                            Gallery Photos
                        </h2>

                        <div className="flex flex-wrap gap-4">
                            {user.galleryPhotos.map((photo, index) => (
                                <img
                                    key={index}
                                    src={photo}
                                    alt={`Customer gallery ${index + 1}`}
                                    className="h-32 w-32 rounded-lg border border-slate-200 object-cover"
                                />
                            ))}
                        </div>
                    </div>
                )}

                {/* Verification Selfie */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h2 className="mb-4 text-lg font-semibold text-slate-800">
                        Identity Verification Selfie
                    </h2>

                    {user.verificationSelfieUrl ? (
                        <a
                            href={user.verificationSelfieUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <img
                                src={user.verificationSelfieUrl}
                                alt="Identity verification selfie"
                                className="h-72 w-72 rounded-xl border border-slate-200 bg-slate-50 object-contain"
                            />
                        </a>
                    ) : (
                        <p className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
                            Verification selfie is not available.
                        </p>
                    )}
                </div>

                {/* Approve / Reject Actions */}
                {user.verificationStatus === "PENDING" && (
                    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                        <h2 className="text-lg font-semibold text-slate-800">
                            Verification Decision
                        </h2>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Rejection Reason
                            </label>

                            <textarea
                                value={rejectionReason}
                                onChange={(e) => setRejectionReason(e.target.value)}
                                placeholder="Enter the reason for rejecting this customer..."
                                rows={4}
                                className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                        </div>

                        <div className="flex flex-wrap justify-end gap-3">
                            <button
                                onClick={() => handleVerification("REJECTED")}
                                disabled={isUpdating || !rejectionReason.trim()}
                                className="rounded-lg bg-red-600 px-6 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {isUpdating ? "Please wait..." : "Reject Customer"}
                            </button>

                            <button
                                onClick={() => handleVerification("APPROVED")}
                                disabled={isUpdating}
                                className="rounded-lg bg-green-600 px-6 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {isUpdating ? "Please wait..." : "Approve Customer"}
                            </button>
                        </div>
                    </div>
                )}

                {user.verificationStatus !== "PENDING" && (
                    <div className="rounded-xl border border-slate-200 bg-white p-5">
                        <p className="text-sm font-medium text-slate-600">
                            This customer has already been reviewed.
                        </p>

                        {user.verifiedAt && (
                            <p className="mt-2 text-sm text-slate-500">
                                Verified on: {formatDate(user.verifiedAt)}
                            </p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

// Reusable detail component
function Detail({ label, value }) {
    return (
        <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-xs font-medium text-slate-500">
                {label}
            </p>

            <p className="mt-1 wrap-break-word text-sm font-semibold text-slate-800">
                {value || "N/A"}
            </p>
        </div>
    );
}
