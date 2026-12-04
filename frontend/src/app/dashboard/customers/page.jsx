
"use client";

import { useState } from "react";
import {
    useAdminCustomers,
    useUpdateCustomerStatus,
} from "@/hooks/useAuth";

import Link from "next/link";

export default function Page() {
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("ALL");

    const { data, isLoading } = useAdminCustomers({
        page,
        limit: 10,
        search,
        status,
    });

    const updateStatus = useUpdateCustomerStatus();

    const customers = data?.data?.customers || [];
    const pagination = data?.data?.pagination;

    const handleStatusChange = async (customer) => {
        const newStatus =
            customer.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

        if (!window.confirm(`Change customer status to ${newStatus}?`)) {
            return;
        }

        try {
            await updateStatus.mutateAsync({
                userId: customer.id,
                status: newStatus,
            });
        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Unable to update customer status"
            );
        }
    };

    return (
        <div className="space-y-6 p-4 md:p-6">
            <div>
                <h1 className="text-2xl font-bold">Customers</h1>
                <p className="text-sm text-gray-500">
                    Manage all customer accounts and their active status.
                </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
                <input
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value);
                        setPage(1);
                    }}
                    placeholder="Search customer name, email or mobile..."
                    className="w-full rounded-lg border px-4 py-2"
                />

                <select
                    value={status}
                    onChange={(e) => {
                        setStatus(e.target.value);
                        setPage(1);
                    }}
                    className="rounded-lg border px-4 py-2"
                >
                    <option value="ALL">All Customers</option>
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                </select>
            </div>

            <div className="overflow-x-auto rounded-xl border bg-white">
                {isLoading ? (
                    <p className="p-8 text-center">Loading customers...</p>
                ) : customers.length === 0 ? (
                    <p className="p-8 text-center text-gray-500">
                        No customers found.
                    </p>
                ) : (
                    <table className="w-full min-w-187.5 text-left text-sm">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="p-4">Customer</th>
                                <th className="p-4">Mobile</th>
                                <th className="p-4">Location</th>
                                <th className="p-4">Registered</th>
                                <th className="p-4">Status</th>
                                <th className="p-4">Action</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y">
                            {customers.map((customer) => (
                                <tr key={customer.id}>
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            {customer.profilePhoto ? (
                                                <img
                                                    src={customer.profilePhoto}
                                                    alt={customer.name}
                                                    className="h-10 w-10 rounded-full object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 font-bold">
                                                    {customer.name?.charAt(0) || "C"}
                                                </div>
                                            )}

                                            <div>
                                                <p className="font-semibold">{customer.name}</p>
                                                <p className="text-xs text-gray-500">
                                                    {customer.email || "N/A"}
                                                </p>
                                            </div>
                                        </div>
                                    </td>

                                    <td className="p-4">
                                        {customer.mobileNumber || customer.phone || "N/A"}
                                    </td>

                                    <td className="p-4">
                                        {[customer.city, customer.state]
                                            .filter(Boolean)
                                            .join(", ") || "N/A"}
                                    </td>

                                    <td className="p-4">
                                        {customer.createdAt
                                            ? new Date(customer.createdAt).toLocaleDateString("en-IN")
                                            : "N/A"}
                                    </td>

                                    <td className="p-4">
                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-semibold ${customer.status === "ACTIVE"
                                                    ? "bg-green-100 text-green-700"
                                                    : "bg-gray-100 text-gray-700"
                                                }`}
                                        >
                                            {customer.status}
                                        </span>
                                    </td>

                                    <td className="p-4">
                                        <div className="flex items-center gap-2">
                                            <button
                                                disabled={updateStatus.isPending}
                                                onClick={() => handleStatusChange(customer)}
                                                className={`rounded-lg px-3 py-2 text-xs font-semibold text-white disabled:opacity-50 ${customer.status === "ACTIVE"
                                                        ? "bg-red-600"
                                                        : "bg-green-600"
                                                    }`}
                                            >
                                                {customer.status === "ACTIVE"
                                                    ? "Deactivate"
                                                    : "Activate"}
                                            </button>
                                            <Link
                                                href={`/dashboard/customers/${customer.id}`}
                                                className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                                            >
                                                View
                                            </Link>

                                            
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}

                {pagination && pagination.totalPages > 1 && (
                    <div className="flex items-center justify-between border-t p-4">
                        <span className="text-sm text-gray-500">
                            Page {pagination.page} of {pagination.totalPages}
                        </span>

                        <div className="flex gap-2">
                            <button
                                disabled={page <= 1}
                                onClick={() => setPage((p) => p - 1)}
                                className="rounded-lg border px-3 py-2 disabled:opacity-40"
                            >
                                Previous
                            </button>

                            <button
                                disabled={page >= pagination.totalPages}
                                onClick={() => setPage((p) => p + 1)}
                                className="rounded-lg border px-3 py-2 disabled:opacity-40"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
