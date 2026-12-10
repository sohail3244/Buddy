
"use client";

import React, {
  useState,
  useEffect,
  useMemo,
} from "react";

import toast from "react-hot-toast";

import {
  Ticket,
  TicketPercent,
  Plus,
  Search,
  RefreshCw,
  Pencil,
  Trash2,
  Eye,
  History,
  X,
  CheckCircle2,
  XCircle,
  Clock,
  CalendarDays,
  Users,
  IndianRupee,
  Percent,
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertCircle,
  Power,
  Copy,
  Gift,
  Layers,
  Filter,
  Save,
  ShieldCheck,
} from "lucide-react";

import {
  useAdminCoupons,
  useAdminCouponById,
  useCreateCoupon,
  useUpdateCoupon,
  useUpdateCouponStatus,
  useDeleteCoupon,
  useCouponUsages,
} from "@/hooks/useCoupon";

import { useAdminPlans } from "@/hooks/usePlan";

// ============================================
// CONSTANTS
// ============================================

const PAGE_SIZE = 10;

const INPUT_CLASS =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 disabled:bg-slate-100";

const BUTTON_CLASS =
  "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";

const STATUS_STYLES = {
  ACTIVE: "bg-emerald-50 text-emerald-700",
  INACTIVE: "bg-slate-100 text-slate-600",
  EXPIRED: "bg-rose-50 text-rose-700",
  UPCOMING: "bg-blue-50 text-blue-700",
  RESERVED: "bg-amber-50 text-amber-700",
  REDEEMED: "bg-emerald-50 text-emerald-700",
  RELEASED: "bg-slate-100 text-slate-600",
};

// ============================================
// HELPERS
// ============================================

const getErrorMessage = (error) => {
  const data = error?.response?.data;

  return (
    data?.errors?.[0]?.message ||
    data?.message ||
    error?.message ||
    "Something went wrong. Please try again."
  );
};

const formatMoney = (value) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
};

const formatDate = (value) => {
  if (!value) return "No expiry";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Invalid date";
  }

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const toLocalDateTime = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const pad = (number) =>
    String(number).padStart(2, "0");

  return (
    `${date.getFullYear()}-` +
    `${pad(date.getMonth() + 1)}-` +
    `${pad(date.getDate())}T` +
    `${pad(date.getHours())}:` +
    `${pad(date.getMinutes())}`
  );
};

const getDiscountLabel = (coupon) => {
  if (coupon.discountType === "PERCENTAGE") {
    return `${Number(coupon.discountValue)}% OFF`;
  }

  return `${formatMoney(coupon.discountValue)} OFF`;
};

const getInitialForm = () => ({
  code: "",
  title: "",
  description: "",
  discountType: "PERCENTAGE",
  discountValue: "",
  maxDiscountAmount: "",
  minPurchaseAmount: "0",
  maxUses: "",
  maxUsesPerUser: "1",
  firstPurchaseOnly: false,
  applicableToAllPlans: true,
  planIds: [],
  startsAt: toLocalDateTime(new Date()),
  expiresAt: "",
  isActive: true,
});

const getCouponForm = (coupon) => ({
  code: coupon.code || "",
  title: coupon.title || "",
  description: coupon.description || "",
  discountType:
    coupon.discountType || "PERCENTAGE",
  discountValue: String(
    coupon.discountValue ?? ""
  ),
  maxDiscountAmount: String(
    coupon.maxDiscountAmount ?? ""
  ),
  minPurchaseAmount: String(
    coupon.minPurchaseAmount ?? 0
  ),
  maxUses: String(coupon.maxUses ?? ""),
  maxUsesPerUser: String(
    coupon.maxUsesPerUser ?? 1
  ),
  firstPurchaseOnly:
    Boolean(coupon.firstPurchaseOnly),
  applicableToAllPlans:
    coupon.applicableToAllPlans !== false,
  planIds:
    coupon.planIds ||
    coupon.couponPlans?.map(
      (item) => item.planId
    ) ||
    [],
  startsAt: toLocalDateTime(coupon.startsAt),
  expiresAt: toLocalDateTime(coupon.expiresAt),
  isActive: Boolean(coupon.isActive),
});

// ============================================
// REUSABLE COMPONENTS
// ============================================

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${
        STATUS_STYLES[status] ||
        "bg-slate-100 text-slate-600"
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status || "UNKNOWN"}
    </span>
  );
}

function Field({
  label,
  required,
  hint,
  children,
}) {
  return (
    <div className="min-w-0 space-y-1.5">
      <label className="block text-sm font-semibold text-slate-700">
        {label}

        {required && (
          <span className="ml-1 text-rose-500">
            *
          </span>
        )}
      </label>

      {children}

      {hint && (
        <p className="text-xs leading-relaxed text-slate-500">
          {hint}
        </p>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
  color,
  subtitle,
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div
        className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${color}`}
      >
        <Icon size={22} />
      </div>

      <p className="text-xs font-medium text-slate-500 sm:text-sm">
        {title}
      </p>

      <h3 className="mt-1 wrap-break-word text-2xl font-bold text-slate-900 sm:text-3xl">
        {value}
      </h3>

      {subtitle && (
        <p className="mt-1 text-xs text-slate-400">
          {subtitle}
        </p>
      )}
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex min-h-56 flex-col items-center justify-center gap-3">
      <Loader2
        size={30}
        className="animate-spin text-indigo-600"
      />

      <p className="text-sm text-slate-500">
        Loading data...
      </p>
    </div>
  );
}

function EmptyState({
  title = "No coupons found",
  description = "Try changing your filters.",
  action,
}) {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center px-5 py-10 text-center">
      <div className="mb-4 rounded-2xl bg-indigo-50 p-5 text-indigo-500">
        <Ticket size={35} />
      </div>

      <h3 className="text-lg font-bold text-slate-800">
        {title}
      </h3>

      <p className="mt-2 max-w-sm text-sm text-slate-500">
        {description}
      </p>

      {action && (
        <div className="mt-5">{action}</div>
      )}
    </div>
  );
}

function ErrorState({ error, onRetry }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-rose-100 bg-rose-50 p-8 text-center">
      <AlertCircle
        size={30}
        className="text-rose-500"
      />

      <p className="text-sm font-medium text-rose-700">
        {getErrorMessage(error)}
      </p>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className={`${BUTTON_CLASS} bg-white text-rose-700`}
        >
          <RefreshCw size={16} />
          Try again
        </button>
      )}
    </div>
  );
}

// ============================================
// MODAL COMPONENT
// ============================================

function Modal({
  title,
  subtitle,
  children,
  onClose,
  busy = false,
  wide = false,
}) {
  const dialogRef = React.useRef(null);
  const closeRef = React.useRef(onClose);
  const busyRef = React.useRef(busy);

  closeRef.current = onClose;
  busyRef.current = busy;

  useEffect(() => {
    const previousOverflow =
      document.body.style.overflow;

    const previousFocus =
      document.activeElement;

    document.body.style.overflow = "hidden";

    dialogRef.current?.focus();

    const handleKeyDown = (event) => {
      if (
        event.key === "Escape" &&
        !busyRef.current
      ) {
        closeRef.current();
      }

      if (event.key === "Tab") {
        const elements =
          dialogRef.current?.querySelectorAll(
            'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex="0"]'
          );

        if (!elements?.length) {
          event.preventDefault();
          return;
        }

        const first = elements[0];
        const last = elements[elements.length - 1];

        if (
          event.shiftKey &&
          (
            document.activeElement === first ||
            document.activeElement === dialogRef.current
          )
        ) {
          event.preventDefault();
          last.focus();
        } else if (
          !event.shiftKey &&
          document.activeElement === last
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.body.style.overflow =
        previousOverflow;

      document.removeEventListener(
        "keydown",
        handleKeyDown
      );

      previousFocus?.focus?.();
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-99999 flex items-end justify-center bg-slate-950/60 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={() => !busy && onClose()}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) =>
          event.stopPropagation()
        }
        className={`flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl outline-none sm:rounded-3xl ${
          wide ? "sm:max-w-5xl" : "sm:max-w-2xl"
        }`}
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-100 p-4 sm:p-6">
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
              {title}
            </h2>

            {subtitle && (
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                {subtitle}
              </p>
            )}
          </div>

          <button
            type="button"
            aria-label="Close dialog"
            disabled={busy}
            onClick={onClose}
            className="shrink-0 rounded-xl bg-slate-100 p-2.5 text-slate-600 hover:bg-slate-200 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
          {children}
        </div>
      </div>
    </div>
  );
}

// ============================================
// PAGINATION
// ============================================

function Pagination({
  pagination,
  page,
  setPage,
  busy,
}) {
  const totalPages = Math.max(
    1,
    Number(pagination?.totalPages || 1)
  );

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-5 sm:flex-row">
      <p className="text-sm text-slate-500">
        Page {page} of {totalPages}

        {pagination?.total !== undefined &&
          ` · ${pagination.total} results`}
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page <= 1 || busy}
          onClick={() =>
            setPage((previous) =>
              Math.max(1, previous - 1)
            )
          }
          className={`${BUTTON_CLASS} border border-slate-200 bg-white text-slate-700`}
        >
          <ChevronLeft size={17} />
          Previous
        </button>

        <button
          type="button"
          disabled={
            page >= totalPages || busy
          }
          onClick={() =>
            setPage((previous) => previous + 1)
          }
          className={`${BUTTON_CLASS} bg-indigo-600 text-white hover:bg-indigo-700`}
        >
          Next
          <ChevronRight size={17} />
        </button>
      </div>
    </div>
  );
}

// ============================================
// COUPON FORM
// ============================================

function CouponForm({
  coupon,
  onClose,
  onSubmit,
  busy,
}) {
  const [form, setForm] = useState(() =>
    coupon
      ? getCouponForm(coupon)
      : getInitialForm()
  );

  const [planPage, setPlanPage] = useState(1);

  const [planSearch, setPlanSearch] =
    useState("");

  const plansQuery = useAdminPlans(
    {
      page: planPage,
      limit: 50,
      search: planSearch,
    },
    {
      enabled: !form.applicableToAllPlans,
    }
  );

  const plans =
    plansQuery.data?.data?.plans || [];

  const planPagination =
    plansQuery.data?.data?.pagination;

  const updateField = (name, value) => {
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const togglePlan = (planId) => {
    setForm((previous) => ({
      ...previous,
      planIds: previous.planIds.includes(planId)
        ? previous.planIds.filter(
            (id) => id !== planId
          )
        : [...previous.planIds, planId],
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (busy) return;

    const code = form.code.trim().toUpperCase();
    const title = form.title.trim();

    const discountValue = Number(
      form.discountValue
    );

    const maxDiscountAmount =
      form.maxDiscountAmount === ""
        ? null
        : Number(form.maxDiscountAmount);

    const minPurchaseAmount = Number(
      form.minPurchaseAmount || 0
    );

    const maxUses =
      form.maxUses === ""
        ? null
        : Number(form.maxUses);

    const maxUsesPerUser = Number(
      form.maxUsesPerUser
    );

    if (!/^[A-Z0-9_-]{3,50}$/.test(code)) {
      return toast.error(
        "Enter a valid coupon code (3–50 characters)"
      );
    }

    if (title.length < 2 || title.length > 150) {
      return toast.error(
        "Title must contain 2–150 characters"
      );
    }

    if (
      !Number.isFinite(discountValue) ||
      discountValue <= 0 ||
      discountValue > 99999999.99
    ) {
      return toast.error(
        "Enter a valid discount amount"
      );
    }

    if (
      form.discountType === "PERCENTAGE" &&
      discountValue >= 100
    ) {
      return toast.error(
        "Percentage discount must be less than 100%"
      );
    }

    if (
      maxDiscountAmount !== null &&
      (
        !Number.isFinite(maxDiscountAmount) ||
        maxDiscountAmount <= 0 ||
        maxDiscountAmount > 99999999.99
      )
    ) {
      return toast.error(
        "Enter a valid maximum discount"
      );
    }

    if (
      !Number.isFinite(minPurchaseAmount) ||
      minPurchaseAmount < 0 ||
      minPurchaseAmount > 99999999.99
    ) {
      return toast.error(
        "Enter a valid minimum purchase amount"
      );
    }

    if (
      maxUses !== null &&
      (
        !Number.isInteger(maxUses) ||
        maxUses < 1 ||
        maxUses > 2147483647
      )
    ) {
      return toast.error(
        "Enter a valid total usage limit"
      );
    }

    if (
      !Number.isInteger(maxUsesPerUser) ||
      maxUsesPerUser < 1 ||
      maxUsesPerUser > 2147483647
    ) {
      return toast.error(
        "Enter a valid per-user usage limit"
      );
    }

    if (
      maxUses !== null &&
      maxUsesPerUser > maxUses
    ) {
      return toast.error(
        "Per-user limit cannot exceed total usage limit"
      );
    }

    if (
      form.firstPurchaseOnly &&
      maxUsesPerUser !== 1
    ) {
      return toast.error(
        "First purchase coupons require a per-user limit of 1"
      );
    }

    if (
      !form.applicableToAllPlans &&
      form.planIds.length === 0
    ) {
      return toast.error(
        "Select at least one subscription plan"
      );
    }

    if (
      !form.applicableToAllPlans &&
      form.planIds.length > 100
    ) {
      return toast.error(
        "Maximum 100 plans can be selected"
      );
    }

    const startsAt = new Date(form.startsAt);

    const expiresAt = form.expiresAt
      ? new Date(form.expiresAt)
      : null;

    if (
      !form.startsAt ||
      Number.isNaN(startsAt.getTime())
    ) {
      return toast.error(
        "Select a valid start date"
      );
    }

    if (
      expiresAt &&
      Number.isNaN(expiresAt.getTime())
    ) {
      return toast.error(
        "Select a valid expiry date"
      );
    }

    if (expiresAt && expiresAt <= startsAt) {
      return toast.error(
        "Expiry date must be after start date"
      );
    }

    const expiryChanged =
      !coupon ||
      form.expiresAt !==
        toLocalDateTime(coupon.expiresAt);

    if (
      expiryChanged &&
      expiresAt &&
      expiresAt <= new Date()
    ) {
      return toast.error(
        "Expiry date must be in the future"
      );
    }

    const payload = {
      code,
      title,
      description:
        form.description.trim() || null,

      discountType: form.discountType,
      discountValue,
      maxDiscountAmount,
      minPurchaseAmount,
      maxUses,
      maxUsesPerUser,

      firstPurchaseOnly:
        form.firstPurchaseOnly,

      applicableToAllPlans:
        form.applicableToAllPlans,

      planIds: form.applicableToAllPlans
        ? []
        : form.planIds,

      startsAt: startsAt.toISOString(),

      expiresAt: expiresAt
        ? expiresAt.toISOString()
        : null,

      isActive: form.isActive,
    };

    // Preserve existing dates when editing.
    // Avoid sending unchanged expired dates.

    if (coupon) {
      if (
        form.startsAt ===
        toLocalDateTime(coupon.startsAt)
      ) {
        delete payload.startsAt;
      }

      if (!expiryChanged) {
        delete payload.expiresAt;
      }
    }

    await onSubmit(payload);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6"
    >
      {/* Basic information */}

      <section className="space-y-4">
        <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800">
          <Ticket
            size={18}
            className="text-indigo-600"
          />
          Basic Information
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Coupon code" required>
            <input
              className={`${INPUT_CLASS} font-mono uppercase`}
              value={form.code}
              maxLength={50}
              required
              placeholder="WELCOME20"
              onChange={(event) =>
                updateField(
                  "code",
                  event.target.value
                    .toUpperCase()
                    .replace(/\s/g, "")
                )
              }
            />
          </Field>

          <Field label="Coupon title" required>
            <input
              className={INPUT_CLASS}
              value={form.title}
              maxLength={150}
              required
              placeholder="Welcome Offer"
              onChange={(event) =>
                updateField(
                  "title",
                  event.target.value
                )
              }
            />
          </Field>
        </div>

        <Field label="Description">
          <textarea
            rows={3}
            maxLength={2000}
            className={`${INPUT_CLASS} resize-y`}
            value={form.description}
            placeholder="Enter coupon description..."
            onChange={(event) =>
              updateField(
                "description",
                event.target.value
              )
            }
          />
        </Field>
      </section>

      {/* Discount settings */}

      <section className="space-y-4 border-t border-slate-100 pt-5">
        <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800">
          <Percent
            size={18}
            className="text-indigo-600"
          />
          Discount Settings
        </h3>

        <div className="grid grid-cols-2 gap-3">
          {[
            {
              value: "PERCENTAGE",
              label: "Percentage",
              icon: Percent,
            },
            {
              value: "FIXED",
              label: "Fixed Amount",
              icon: IndianRupee,
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <button
                type="button"
                key={item.value}
                onClick={() =>
                  updateField(
                    "discountType",
                    item.value
                  )
                }
                className={`flex flex-col items-center gap-2 rounded-2xl border p-4 text-sm font-semibold transition ${
                  form.discountType === item.value
                    ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Icon size={23} />
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            required
            label={
              form.discountType === "PERCENTAGE"
                ? "Discount percentage (%)"
                : "Discount amount (₹)"
            }
          >
            <input
              type="number"
              min="0.01"
              max={
                form.discountType === "PERCENTAGE"
                  ? 99.99
                  : 99999999.99
              }
              step="0.01"
              required
              className={INPUT_CLASS}
              value={form.discountValue}
              placeholder="20"
              onChange={(event) =>
                updateField(
                  "discountValue",
                  event.target.value
                )
              }
            />
          </Field>

          <Field
            label="Maximum discount (₹)"
            hint="Leave empty for no discount cap."
          >
            <input
              type="number"
              min="0.01"
              max="99999999.99"
              step="0.01"
              className={INPUT_CLASS}
              value={form.maxDiscountAmount}
              placeholder="No limit"
              onChange={(event) =>
                updateField(
                  "maxDiscountAmount",
                  event.target.value
                )
              }
            />
          </Field>

          <Field
            label="Minimum purchase amount (₹)"
            hint="Minimum subscription price required."
          >
            <input
              type="number"
              min="0"
              max="99999999.99"
              step="0.01"
              className={INPUT_CLASS}
              value={form.minPurchaseAmount}
              onChange={(event) =>
                updateField(
                  "minPurchaseAmount",
                  event.target.value
                )
              }
            />
          </Field>
        </div>
      </section>

      {/* Usage limits */}

      <section className="space-y-4 border-t border-slate-100 pt-5">
        <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800">
          <Users
            size={18}
            className="text-indigo-600"
          />
          Usage Limits
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            label="Total usage limit"
            hint="Leave empty for unlimited total uses."
          >
            <input
              type="number"
              min="1"
              max="2147483647"
              step="1"
              className={INPUT_CLASS}
              value={form.maxUses}
              placeholder="Unlimited"
              onChange={(event) =>
                updateField(
                  "maxUses",
                  event.target.value
                )
              }
            />
          </Field>

          <Field
            label="Usage limit per user"
            required
          >
            <input
              type="number"
              min="1"
              max="2147483647"
              step="1"
              required
              disabled={form.firstPurchaseOnly}
              className={INPUT_CLASS}
              value={form.maxUsesPerUser}
              onChange={(event) =>
                updateField(
                  "maxUsesPerUser",
                  event.target.value
                )
              }
            />
          </Field>
        </div>

        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4">
          <input
            type="checkbox"
            checked={form.firstPurchaseOnly}
            className="mt-1 h-4 w-4 accent-indigo-600"
            onChange={(event) =>
              setForm((previous) => ({
                ...previous,
                firstPurchaseOnly:
                  event.target.checked,
                maxUsesPerUser:
                  event.target.checked
                    ? "1"
                    : previous.maxUsesPerUser,
              }))
            }
          />

          <div>
            <p className="text-sm font-semibold text-slate-800">
              First purchase only
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Only customers without a previous
              successful subscription purchase
              can use this coupon.
            </p>
          </div>
        </label>
      </section>

      {/* Applicable plans */}

      <section className="space-y-4 border-t border-slate-100 pt-5">
        <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800">
          <Layers
            size={18}
            className="text-indigo-600"
          />
          Applicable Subscription Plans
        </h3>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() =>
              setForm((previous) => ({
                ...previous,
                applicableToAllPlans: true,
                planIds: [],
              }))
            }
            className={`rounded-xl border p-3 text-sm font-semibold ${
              form.applicableToAllPlans
                ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                : "border-slate-200 text-slate-600"
            }`}
          >
            All Plans
          </button>

          <button
            type="button"
            onClick={() =>
              updateField(
                "applicableToAllPlans",
                false
              )
            }
            className={`rounded-xl border p-3 text-sm font-semibold ${
              !form.applicableToAllPlans
                ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                : "border-slate-200 text-slate-600"
            }`}
          >
            Specific Plans
          </button>
        </div>

        {!form.applicableToAllPlans && (
          <div className="space-y-3 rounded-2xl border border-slate-200 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-slate-700">
                Select plans
              </p>

              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">
                {form.planIds.length} selected
              </span>
            </div>

            <input
              className={INPUT_CLASS}
              placeholder="Search plans..."
              value={planSearch}
              onChange={(event) => {
                setPlanSearch(event.target.value);
                setPlanPage(1);
              }}
            />

            {plansQuery.isLoading ? (
              <LoadingState />
            ) : plansQuery.isError ? (
              <ErrorState
                error={plansQuery.error}
                onRetry={plansQuery.refetch}
              />
            ) : (
              <>
                <div className="max-h-64 space-y-2 overflow-y-auto">
                  {plans.length === 0 && (
                    <p className="py-4 text-center text-sm text-slate-500">
                      No plans found.
                    </p>
                  )}

                  {plans.map((plan) => (
                    <label
                      key={plan.id}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 ${
                        form.planIds.includes(plan.id)
                          ? "border-indigo-300 bg-indigo-50"
                          : "border-slate-100 bg-slate-50"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={form.planIds.includes(
                          plan.id
                        )}
                        onChange={() =>
                          togglePlan(plan.id)
                        }
                        className="h-4 w-4 shrink-0 accent-indigo-600"
                      />

                      <div className="min-w-0 flex-1">
                        <p className="wrap-break-word text-sm font-semibold text-slate-800">
                          {plan.name}
                        </p>

                        <p className="text-xs text-slate-500">
                          {plan.validityDays} days
                          {!plan.isActive &&
                            " · Inactive"}
                        </p>
                      </div>

                      <span className="text-sm font-bold text-indigo-600">
                        {formatMoney(plan.price)}
                      </span>
                    </label>
                  ))}
                </div>

                {Number(
                  planPagination?.totalPages
                ) > 1 && (
                  <Pagination
                    pagination={planPagination}
                    page={planPage}
                    setPage={setPlanPage}
                    busy={plansQuery.isFetching}
                  />
                )}
              </>
            )}
          </div>
        )}
      </section>

      {/* Validity */}

      <section className="space-y-4 border-t border-slate-100 pt-5">
        <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800">
          <CalendarDays
            size={18}
            className="text-indigo-600"
          />
          Coupon Validity
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Start date" required>
            <input
              type="datetime-local"
              required
              className={INPUT_CLASS}
              value={form.startsAt}
              onChange={(event) =>
                updateField(
                  "startsAt",
                  event.target.value
                )
              }
            />
          </Field>

          <Field
            label="Expiry date"
            hint="Leave empty for no expiry date."
          >
            <input
              type="datetime-local"
              className={INPUT_CLASS}
              value={form.expiresAt}
              onChange={(event) =>
                updateField(
                  "expiresAt",
                  event.target.value
                )
              }
            />
          </Field>
        </div>

        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-slate-200 p-4">
          <div>
            <p className="text-sm font-semibold text-slate-800">
              Coupon enabled
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Customers can use it when its
              validity and eligibility rules are met.
            </p>
          </div>

          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(event) =>
              updateField(
                "isActive",
                event.target.checked
              )
            }
            className="h-5 w-5 shrink-0 accent-indigo-600"
          />
        </label>
      </section>

      {/* Form actions */}

      <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
        <button
          type="button"
          disabled={busy}
          onClick={onClose}
          className={`${BUTTON_CLASS} border border-slate-200 text-slate-700 hover:bg-slate-50`}
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={busy}
          className={`${BUTTON_CLASS} bg-indigo-600 text-white hover:bg-indigo-700`}
        >
          {busy ? (
            <Loader2
              size={18}
              className="animate-spin"
            />
          ) : (
            <Save size={18} />
          )}

          {busy
            ? "Saving..."
            : coupon
              ? "Update Coupon"
              : "Create Coupon"}
        </button>
      </div>
    </form>
  );
}

// ============================================
// COUPON CARD
// ============================================

function CouponCard({
  coupon,
  onView,
  onEdit,
  onDelete,
  onToggle,
  onUsage,
  busy,
}) {
  const totalUses = Number(
    coupon.totalUses || 0
  );

  const redeemedUses = Number(
    coupon.redeemedUses || 0
  );

  const reservedUses = Number(
    coupon.reservedUses || 0
  );

  const unlimited = coupon.maxUses == null;

  const progress = unlimited
    ? 0
    : Math.min(
        100,
        (totalUses /
          Math.max(1, Number(coupon.maxUses))) *
          100
      );

  const hasUsageHistory =
    Number(coupon._count?.usages || 0) > 0 ||
    totalUses > 0 ||
    Number(coupon.releasedUses || 0) > 0;

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(
        coupon.code
      );

      toast.success("Coupon code copied");
    } catch {
      toast.error("Unable to copy coupon code");
    }
  };

  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-indigo-200 hover:shadow-md">
      <div className="relative overflow-hidden bg-linear-to-br from-indigo-50 via-white to-violet-50 p-4 sm:p-5">
        <TicketPercent
          size={120}
          className="pointer-events-none absolute -bottom-8 -right-5 -rotate-12 text-indigo-100/70"
        />

        <div className="relative flex items-start justify-between gap-2">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <TicketPercent size={23} />
          </div>

          <StatusBadge status={coupon.status} />
        </div>

        <div className="relative mt-4">
          <div className="flex min-w-0 items-center gap-2">
            <h3 className="break-all font-mono text-lg font-bold text-slate-900">
              {coupon.code}
            </h3>

            <button
              type="button"
              title="Copy coupon code"
              aria-label="Copy coupon code"
              onClick={copyCode}
              className="shrink-0 rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-indigo-600"
            >
              <Copy size={15} />
            </button>
          </div>

          <p className="mt-1 wrap-break-word text-sm text-slate-500">
            {coupon.title}
          </p>

          <h4 className="mt-4 text-2xl font-black text-indigo-600 sm:text-3xl">
            {getDiscountLabel(coupon)}
          </h4>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-4 sm:p-5">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xs text-slate-500">
              Min. purchase
            </p>

            <p className="mt-1 wrap-break-word text-sm font-bold text-slate-800">
              {formatMoney(
                coupon.minPurchaseAmount
              )}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xs text-slate-500">
              Max. discount
            </p>

            <p className="mt-1 wrap-break-word text-sm font-bold text-slate-800">
              {coupon.maxDiscountAmount == null
                ? "No cap"
                : formatMoney(
                    coupon.maxDiscountAmount
                  )}
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <Layers
              size={16}
              className="shrink-0 text-indigo-500"
            />

            {coupon.applicableToAllPlans
              ? "Applicable to all plans"
              : `${
                  coupon.planIds?.length ||
                  coupon.couponPlans?.length ||
                  0
                } selected plans`}
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-600">
            <Users
              size={16}
              className="shrink-0 text-indigo-500"
            />

            {coupon.maxUsesPerUser} use(s) per user
          </div>

          <div className="flex items-start gap-2 text-xs text-slate-600">
            <CalendarDays
              size={16}
              className="shrink-0 text-indigo-500"
            />

            <span>
              Expires: {formatDate(coupon.expiresAt)}
            </span>
          </div>

          {coupon.firstPurchaseOnly && (
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-700">
              <Gift size={16} />
              First purchase only
            </div>
          )}
        </div>

        <div className="space-y-2 rounded-xl border border-slate-100 p-3">
          <div className="flex justify-between gap-2 text-xs">
            <span className="font-medium text-slate-500">
              Coupon usage
            </span>

            <span className="font-bold text-slate-800">
              {totalUses} /{" "}
              {unlimited ? "Unlimited" : coupon.maxUses}
            </span>
          </div>

          {!unlimited && (
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all ${
                  progress >= 100
                    ? "bg-rose-500"
                    : "bg-indigo-500"
                }`}
                style={{
                  width: `${progress}%`,
                }}
              />
            </div>
          )}

          <div className="flex flex-wrap justify-between gap-2 text-[11px]">
            <span className="font-medium text-emerald-600">
              {redeemedUses} redeemed
            </span>

            <span className="font-medium text-amber-600">
              {reservedUses} reserved
            </span>
          </div>

          {coupon.isExhausted && (
            <p className="text-xs font-semibold text-rose-600">
              Usage limit reached
            </p>
          )}
        </div>

        <div className="mt-auto grid grid-cols-2 gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => onView(coupon)}
            className={`${BUTTON_CLASS} bg-slate-100 text-slate-700 hover:bg-slate-200`}
          >
            <Eye size={16} />
            Details
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => onEdit(coupon)}
            className={`${BUTTON_CLASS} bg-indigo-50 text-indigo-700 hover:bg-indigo-100`}
          >
            <Pencil size={16} />
            Edit
          </button>

          <button
            type="button"
            onClick={() => onUsage(coupon)}
            className={`${BUTTON_CLASS} bg-violet-50 text-violet-700 hover:bg-violet-100`}
          >
            <History size={16} />
            Usage
          </button>

          <button
            type="button"
            disabled={
              busy ||
              (
                !coupon.isActive &&
                coupon.expiresAt &&
                new Date(coupon.expiresAt) <=
                  new Date()
              )
            }
            onClick={() => onToggle(coupon)}
            className={`${BUTTON_CLASS} ${
              coupon.isActive
                ? "bg-amber-50 text-amber-700 hover:bg-amber-100"
                : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
            }`}
          >
            <Power size={16} />

            {coupon.isActive
              ? "Disable"
              : "Enable"}
          </button>

          <button
            type="button"
            disabled={busy || hasUsageHistory}
            title={
              hasUsageHistory
                ? "Coupons with usage history cannot be deleted"
                : "Delete coupon"
            }
            onClick={() => onDelete(coupon)}
            className={`${BUTTON_CLASS} col-span-2 border border-rose-100 text-rose-600 hover:bg-rose-50`}
          >
            <Trash2 size={16} />
            Delete Coupon
          </button>
        </div>
      </div>
    </article>
  );
}

// ============================================
// COUPON DETAILS
// ============================================

function CouponDetails({ couponId }) {
  const query =
    useAdminCouponById(couponId);

  const coupon = query.data?.data?.coupon;

  if (query.isLoading) {
    return <LoadingState />;
  }

  if (query.isError) {
    return (
      <ErrorState
        error={query.error}
        onRetry={query.refetch}
      />
    );
  }

  if (!coupon) {
    return (
      <EmptyState
        title="Coupon not found"
        description="Coupon details are unavailable."
      />
    );
  }

  const details = [
    ["Coupon code", coupon.code],
    ["Title", coupon.title],
    ["Discount type", coupon.discountType],
    ["Discount", getDiscountLabel(coupon)],
    [
      "Maximum discount",
      coupon.maxDiscountAmount == null
        ? "No cap"
        : formatMoney(coupon.maxDiscountAmount),
    ],
    [
      "Minimum purchase",
      formatMoney(coupon.minPurchaseAmount),
    ],
    [
      "Total usage limit",
      coupon.maxUses ?? "Unlimited",
    ],
    [
      "Per-user limit",
      coupon.maxUsesPerUser,
    ],
    [
      "Remaining uses",
      coupon.remainingUses ?? "Unlimited",
    ],
    [
      "First purchase only",
      coupon.firstPurchaseOnly ? "Yes" : "No",
    ],
    [
      "Applicable plans",
      coupon.applicableToAllPlans
        ? "All plans"
        : "Specific plans",
    ],
    [
      "Enabled",
      coupon.isActive ? "Yes" : "No",
    ],
    ["Start date", formatDate(coupon.startsAt)],
    ["Expiry date", formatDate(coupon.expiresAt)],
    ["Created at", formatDate(coupon.createdAt)],
    ["Updated at", formatDate(coupon.updatedAt)],
  ];

  const selectedPlans =
    coupon.plans ||
    coupon.couponPlans?.map(
      (item) => item.plan
    ) ||
    [];

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-linear-to-br from-indigo-600 to-violet-600 p-5 text-white">
        <div className="flex items-start justify-between gap-3">
          <TicketPercent size={32} />

          <StatusBadge status={coupon.status} />
        </div>

        <h3 className="mt-4 break-all font-mono text-xl font-bold">
          {coupon.code}
        </h3>

        <p className="mt-1 text-sm text-indigo-100">
          {coupon.title}
        </p>

        <p className="mt-3 text-3xl font-black">
          {getDiscountLabel(coupon)}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard
          title="Redeemed"
          value={coupon.redeemedUses || 0}
          icon={CheckCircle2}
          color="bg-emerald-50 text-emerald-600"
        />

        <StatCard
          title="Reserved"
          value={coupon.reservedUses || 0}
          icon={Clock}
          color="bg-amber-50 text-amber-600"
        />

        <StatCard
          title="Released"
          value={coupon.releasedUses || 0}
          icon={XCircle}
          color="bg-slate-100 text-slate-600"
        />
      </div>

      {coupon.description && (
        <div className="rounded-xl bg-slate-50 p-4">
          <h4 className="text-sm font-bold text-slate-800">
            Description
          </h4>

          <p className="mt-2 whitespace-pre-wrap wrap-break-word text-sm text-slate-600">
            {coupon.description}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {details.map(([label, value]) => (
          <div
            key={label}
            className="min-w-0 rounded-xl border border-slate-100 p-3"
          >
            <p className="text-xs text-slate-500">
              {label}
            </p>

            <p className="mt-1 wrap-break-word text-sm font-semibold text-slate-800">
              {String(value ?? "—")}
            </p>
          </div>
        ))}
      </div>

      {!coupon.applicableToAllPlans && (
        <div className="space-y-3">
          <h4 className="text-sm font-bold text-slate-800">
            Applicable Plans
          </h4>

          {selectedPlans
            .filter(Boolean)
            .map((plan) => (
              <div
                key={plan.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3"
              >
                <div className="min-w-0">
                  <p className="wrap-break-word text-sm font-semibold text-slate-800">
                    {plan.name}
                  </p>

                  <p className="text-xs text-slate-500">
                    {plan.validityDays} days
                  </p>
                </div>

                <p className="text-sm font-bold text-indigo-600">
                  {formatMoney(plan.price)}
                </p>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}

// ============================================
// COUPON USAGE HISTORY
// ============================================

function CouponUsageHistory({ couponId }) {
  const [page, setPage] = useState(1);

  const [status, setStatus] = useState("");

  const [search, setSearch] = useState("");

  const [debouncedSearch, setDebouncedSearch] =
    useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  const params = useMemo(
    () => ({
      page,
      limit: PAGE_SIZE,
      status,
      search: debouncedSearch,
      sortBy: "createdAt",
      sortOrder: "desc",
    }),
    [page, status, debouncedSearch]
  );

  const query = useCouponUsages(
    couponId,
    params
  );

  const data = query.data?.data;

  const usages = data?.usages || [];

  const summary = data?.summary || {};

  const pagination = data?.pagination;

  useEffect(() => {
    if (!pagination) return;

    const lastPage = Math.max(
      1,
      Number(pagination.totalPages || 1)
    );

    if (page > lastPage) {
      setPage(lastPage);
    }
  }, [pagination, page]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          title="Total uses"
          value={summary.totalUses ?? "—"}
          icon={Users}
          color="bg-indigo-50 text-indigo-600"
        />

        <StatCard
          title="Redeemed"
          value={summary.redeemedUses ?? "—"}
          icon={CheckCircle2}
          color="bg-emerald-50 text-emerald-600"
        />

        <StatCard
          title="Reserved"
          value={summary.reservedUses ?? "—"}
          icon={Clock}
          color="bg-amber-50 text-amber-600"
        />

        <StatCard
          title="Released"
          value={summary.releasedUses ?? "—"}
          icon={XCircle}
          color="bg-slate-100 text-slate-600"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-3.5 text-slate-400"
          />

          <input
            className={`${INPUT_CLASS} pl-10`}
            value={search}
            maxLength={150}
            placeholder="Search customer or plan..."
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />
        </div>

        <select
          className={INPUT_CLASS}
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          <option value="RESERVED">Reserved</option>
          <option value="REDEEMED">Redeemed</option>
          <option value="RELEASED">Released</option>
        </select>
      </div>

      {query.isLoading ? (
        <LoadingState />
      ) : query.isError ? (
        <ErrorState
          error={query.error}
          onRetry={query.refetch}
        />
      ) : usages.length === 0 ? (
        <EmptyState
          title="No usage history"
          description="Coupon usage records will appear here."
        />
      ) : (
        <div className="space-y-3">
          {usages.map((usage) => (
            <div
              key={usage.id}
              className="rounded-2xl border border-slate-200 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-50 font-bold text-indigo-600">
                    {usage.user?.name
                      ?.charAt(0)
                      ?.toUpperCase() || "U"}
                  </div>

                  <div className="min-w-0">
                    <p className="wrap-break-word text-sm font-bold text-slate-800">
                      {usage.user?.name || "Customer"}
                    </p>

                    <p className="break-all text-xs text-slate-500">
                      {usage.user?.email || "—"}
                    </p>

                    {usage.user?.mobileNumber && (
                      <p className="text-xs text-slate-500">
                        {usage.user.mobileNumber}
                      </p>
                    )}
                  </div>
                </div>

                <StatusBadge status={usage.status} />
              </div>

              <div className="mt-4 rounded-xl bg-slate-50 p-3">
                <p className="text-xs text-slate-500">
                  Subscription plan
                </p>

                <p className="mt-1 wrap-break-word text-sm font-semibold text-slate-800">
                  {usage.subscription?.planName ||
                    "Subscription"}
                </p>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2">
                <div className="min-w-0 rounded-xl bg-slate-50 p-2.5 sm:p-3">
                  <p className="text-[11px] text-slate-500">
                    Original
                  </p>

                  <p className="mt-1 wrap-break-word text-xs font-bold text-slate-800 sm:text-sm">
                    {formatMoney(
                      usage.originalAmount
                    )}
                  </p>
                </div>

                <div className="min-w-0 rounded-xl bg-emerald-50 p-2.5 sm:p-3">
                  <p className="text-[11px] text-emerald-600">
                    Discount
                  </p>

                  <p className="mt-1 wrap-break-word text-xs font-bold text-emerald-700 sm:text-sm">
                    {formatMoney(
                      usage.discountAmount
                    )}
                  </p>
                </div>

                <div className="min-w-0 rounded-xl bg-indigo-50 p-2.5 sm:p-3">
                  <p className="text-[11px] text-indigo-600">
                    Final amount
                  </p>

                  <p className="mt-1 wrap-break-word text-xs font-bold text-indigo-700 sm:text-sm">
                    {formatMoney(
                      usage.finalAmount
                    )}
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-1.5 text-xs text-slate-500">
                <p>
                  Reserved:{" "}
                  {formatDate(usage.reservedAt)}
                </p>

                {usage.redeemedAt && (
                  <p>
                    Redeemed:{" "}
                    {formatDate(usage.redeemedAt)}
                  </p>
                )}

                {usage.releasedAt && (
                  <p>
                    Released:{" "}
                    {formatDate(usage.releasedAt)}
                  </p>
                )}

                {usage.releaseReason && (
                  <p className="wrap-break-word">
                    Reason: {usage.releaseReason}
                  </p>
                )}

                <p className="break-all">
                  Subscription ID:{" "}
                  {usage.subscriptionId}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {pagination && (
        <Pagination
          pagination={pagination}
          page={page}
          setPage={setPage}
          busy={query.isFetching}
        />
      )}
    </div>
  );
}

// ============================================
// MAIN ADMIN COUPON PAGE
// ============================================

export default function AdminCouponPage() {
  const [page, setPage] = useState(1);

  const [search, setSearch] = useState("");

  const [debouncedSearch, setDebouncedSearch] =
    useState("");

  const [status, setStatus] = useState("");

  const [discountType, setDiscountType] =
    useState("");

  const [sortBy, setSortBy] =
    useState("createdAt");

  const [sortOrder, setSortOrder] =
    useState("desc");

  const [modal, setModal] = useState(null);

  const [selectedCoupon, setSelectedCoupon] =
    useState(null);

  const [showFilters, setShowFilters] =
    useState(false);

  // ==========================================
  // DEBOUNCED SEARCH
  // ==========================================

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  // ==========================================
  // QUERY PARAMETERS
  // ==========================================

  const params = useMemo(
    () => ({
      page,
      limit: PAGE_SIZE,
      search: debouncedSearch,
      status,
      discountType,
      sortBy,
      sortOrder,
    }),
    [
      page,
      debouncedSearch,
      status,
      discountType,
      sortBy,
      sortOrder,
    ]
  );

  // ==========================================
  // COUPON API HOOKS
  // ==========================================

  const couponsQuery = useAdminCoupons(params);

  const totalQuery = useAdminCoupons({
    page: 1,
    limit: 1,
  });

  const activeQuery = useAdminCoupons({
    page: 1,
    limit: 1,
    status: "ACTIVE",
  });

  const inactiveQuery = useAdminCoupons({
    page: 1,
    limit: 1,
    status: "INACTIVE",
  });

  const expiredQuery = useAdminCoupons({
    page: 1,
    limit: 1,
    status: "EXPIRED",
  });

  const createMutation = useCreateCoupon();

  const updateMutation = useUpdateCoupon();

  const statusMutation = useUpdateCouponStatus();

  const deleteMutation = useDeleteCoupon();

  const coupons =
    couponsQuery.data?.data?.coupons || [];

  const pagination =
    couponsQuery.data?.data?.pagination;

  const busy =
    createMutation.isPending ||
    updateMutation.isPending ||
    statusMutation.isPending ||
    deleteMutation.isPending;

  // ==========================================
  // PAGINATION CORRECTION
  // ==========================================

  useEffect(() => {
    if (!pagination) return;

    const lastPage = Math.max(
      1,
      Number(pagination.totalPages || 1)
    );

    if (page > lastPage) {
      setPage(lastPage);
    }
  }, [pagination, page]);

  // ==========================================
  // MODAL HANDLERS
  // ==========================================

  const openModal = (type, coupon = null) => {
    setSelectedCoupon(coupon);
    setModal(type);
  };

  const closeModal = () => {
    setModal(null);
    setSelectedCoupon(null);
  };

  // ==========================================
  // CREATE COUPON
  // ==========================================

  const handleCreateCoupon = async (payload) => {
    if (busy) return;

    try {
      const response =
        await createMutation.mutateAsync(payload);

      toast.success(
        response?.message ||
          "Coupon created successfully"
      );

      setPage(1);
      closeModal();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  // ==========================================
  // UPDATE COUPON
  // ==========================================

  const handleUpdateCoupon = async (payload) => {
    if (busy || !selectedCoupon?.id) return;

    try {
      const response =
        await updateMutation.mutateAsync({
          id: selectedCoupon.id,
          payload,
        });

      toast.success(
        response?.message ||
          "Coupon updated successfully"
      );

      closeModal();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  // ==========================================
  // UPDATE COUPON STATUS
  // ==========================================

  const handleUpdateStatus = async () => {
    if (busy || !selectedCoupon?.id) return;

    try {
      const nextStatus =
        !selectedCoupon.isActive;

      const response =
        await statusMutation.mutateAsync({
          id: selectedCoupon.id,
          isActive: nextStatus,
        });

      toast.success(
        response?.message ||
          (
            nextStatus
              ? "Coupon enabled successfully"
              : "Coupon disabled successfully"
          )
      );

      closeModal();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  // ==========================================
  // DELETE COUPON
  // ==========================================

  const handleDeleteCoupon = async () => {
    if (busy || !selectedCoupon?.id) return;

    try {
      const response =
        await deleteMutation.mutateAsync(
          selectedCoupon.id
        );

      toast.success(
        response?.message ||
          "Coupon deleted successfully"
      );

      closeModal();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  // ==========================================
  // REFRESH DATA
  // ==========================================

  const handleRefresh = async () => {
    try {
      await Promise.all([
        couponsQuery.refetch({
          throwOnError: true,
        }),
        totalQuery.refetch({
          throwOnError: true,
        }),
        activeQuery.refetch({
          throwOnError: true,
        }),
        inactiveQuery.refetch({
          throwOnError: true,
        }),
        expiredQuery.refetch({
          throwOnError: true,
        }),
      ]);

      toast.success("Coupon data refreshed");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const refreshing =
    couponsQuery.isFetching ||
    totalQuery.isFetching ||
    activeQuery.isFetching ||
    inactiveQuery.isFetching ||
    expiredQuery.isFetching;

  const resetFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setStatus("");
    setDiscountType("");
    setSortBy("createdAt");
    setSortOrder("desc");
    setPage(1);
  };

  const getCount = (query) => {
    if (query.isLoading || query.isError) {
      return "—";
    }

    return query.data?.data?.pagination?.total ?? 0;
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <main className="min-h-screen min-w-0 bg-slate-50 p-3 sm:p-5 lg:p-7">
      <div className="mx-auto max-w-[1600px] space-y-5 sm:space-y-6">

        {/* Header */}

        <header className="relative overflow-hidden rounded-2xl bg-linear-to-br from-indigo-700 via-indigo-600 to-violet-600 p-5 text-white shadow-lg sm:rounded-3xl sm:p-7">
          <TicketPercent
            size={230}
            className="pointer-events-none absolute -bottom-20 -right-10 -rotate-12 text-white/10"
          />

          <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium">
                <ShieldCheck size={15} />
                Super Admin
              </div>

              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
                Coupon Management
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-relaxed text-indigo-100">
                Create promotional offers, manage
                subscription discounts and track
                coupon usage.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 sm:gap-3">
              <button
                type="button"
                disabled={refreshing}
                onClick={handleRefresh}
                className={`${BUTTON_CLASS} border border-white/25 bg-white/10 text-white hover:bg-white/20`}
              >
                <RefreshCw
                  size={18}
                  className={
                    refreshing
                      ? "animate-spin"
                      : ""
                  }
                />

                Refresh
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={() => openModal("create")}
                className={`${BUTTON_CLASS} bg-white text-indigo-700 shadow-sm hover:bg-indigo-50`}
              >
                <Plus size={19} />
                Create Coupon
              </button>
            </div>
          </div>
        </header>

        {/* Global statistics */}

        <section className="grid grid-cols-2 gap-3 xl:grid-cols-4 sm:gap-4">
          <StatCard
            title="Total Coupons"
            value={getCount(totalQuery)}
            icon={Ticket}
            color="bg-indigo-50 text-indigo-600"
            subtitle="All promotional offers"
          />

          <StatCard
            title="Active Coupons"
            value={getCount(activeQuery)}
            icon={CheckCircle2}
            color="bg-emerald-50 text-emerald-600"
            subtitle="Enabled and within validity"
          />

          <StatCard
            title="Inactive Coupons"
            value={getCount(inactiveQuery)}
            icon={Power}
            color="bg-slate-100 text-slate-600"
            subtitle="Disabled offers"
          />

          <StatCard
            title="Expired Coupons"
            value={getCount(expiredQuery)}
            icon={Clock}
            color="bg-rose-50 text-rose-600"
            subtitle="Validity period ended"
          />
        </section>

        {[
          totalQuery,
          activeQuery,
          inactiveQuery,
          expiredQuery,
        ].some((query) => query.isError) && (
          <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">
            <AlertCircle
              size={18}
              className="shrink-0"
            />

            Some statistics could not be loaded.
            Use Refresh to try again.
          </div>
        )}

        {/* Search and filters */}

        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative min-w-0 flex-1">
              <Search
                size={19}
                className="absolute left-3.5 top-3.5 text-slate-400"
              />

              <input
                className={`${INPUT_CLASS} pl-11 pr-10`}
                value={search}
                maxLength={150}
                placeholder="Search coupon code, title..."
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />

              {search && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-3.5 text-slate-400 hover:text-slate-700"
                >
                  <X size={18} />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                setShowFilters(
                  (previous) => !previous
                )
              }
              className={`${BUTTON_CLASS} border ${
                showFilters
                  ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                  : "border-slate-200 text-slate-700"
              }`}
            >
              <Filter size={17} />

              {showFilters
                ? "Hide Filters"
                : "Filters"}
            </button>
          </div>

          {showFilters && (
            <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2 xl:grid-cols-4">
              <Field label="Status">
                <select
                  className={INPUT_CLASS}
                  value={status}
                  onChange={(event) => {
                    setStatus(event.target.value);
                    setPage(1);
                  }}
                >
                  <option value="">All statuses</option>
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                  <option value="EXPIRED">Expired</option>
                  <option value="UPCOMING">Upcoming</option>
                </select>
              </Field>

              <Field label="Discount type">
                <select
                  className={INPUT_CLASS}
                  value={discountType}
                  onChange={(event) => {
                    setDiscountType(
                      event.target.value
                    );
                    setPage(1);
                  }}
                >
                  <option value="">All types</option>
                  <option value="PERCENTAGE">
                    Percentage
                  </option>
                  <option value="FIXED">
                    Fixed amount
                  </option>
                </select>
              </Field>

              <Field label="Sort by">
                <select
                  className={INPUT_CLASS}
                  value={sortBy}
                  onChange={(event) => {
                    setSortBy(event.target.value);
                    setPage(1);
                  }}
                >
                  <option value="createdAt">
                    Created date
                  </option>
                  <option value="updatedAt">
                    Updated date
                  </option>
                  <option value="code">
                    Coupon code
                  </option>
                  <option value="title">
                    Title
                  </option>
                  <option value="discountValue">
                    Discount value
                  </option>
                  <option value="startsAt">
                    Start date
                  </option>
                  <option value="expiresAt">
                    Expiry date
                  </option>
                </select>
              </Field>

              <Field label="Sort order">
                <select
                  className={INPUT_CLASS}
                  value={sortOrder}
                  onChange={(event) => {
                    setSortOrder(
                      event.target.value
                    );
                    setPage(1);
                  }}
                >
                  <option value="desc">
                    Descending
                  </option>
                  <option value="asc">
                    Ascending
                  </option>
                </select>
              </Field>

              <button
                type="button"
                onClick={resetFilters}
                className={`${BUTTON_CLASS} border border-slate-200 text-slate-600`}
              >
                <RefreshCw size={15} />
                Reset Filters
              </button>
            </div>
          )}
        </section>

        {/* Coupon list heading */}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
              All Coupons
            </h2>

            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              {pagination?.total ?? 0} matching coupons
            </p>
          </div>

          {couponsQuery.isFetching &&
            !couponsQuery.isLoading && (
              <span className="flex items-center gap-2 text-xs text-indigo-600">
                <Loader2
                  size={15}
                  className="animate-spin"
                />
                Updating...
              </span>
            )}
        </div>

        {/* Coupon list */}

        {couponsQuery.isLoading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
            {Array.from({ length: 6 }).map(
              (_, index) => (
                <div
                  key={index}
                  className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <div className="h-12 w-12 rounded-xl bg-slate-200" />

                  <div className="mt-5 h-5 w-2/3 rounded bg-slate-200" />

                  <div className="mt-3 h-4 w-1/2 rounded bg-slate-100" />

                  <div className="mt-6 h-16 rounded-xl bg-slate-100" />

                  <div className="mt-4 h-16 rounded-xl bg-slate-100" />

                  <div className="mt-4 h-10 rounded-xl bg-slate-100" />
                </div>
              )
            )}
          </div>
        ) : couponsQuery.isError ? (
          <ErrorState
            error={couponsQuery.error}
            onRetry={couponsQuery.refetch}
          />
        ) : coupons.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white">
            <EmptyState
              title="No coupons found"
              description="Create a new promotional coupon or change your search filters."
              action={
                <button
                  type="button"
                  onClick={() =>
                    openModal("create")
                  }
                  className={`${BUTTON_CLASS} bg-indigo-600 text-white hover:bg-indigo-700`}
                >
                  <Plus size={18} />
                  Create Coupon
                </button>
              }
            />
          </div>
        ) : (
          <section className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
            {coupons.map((coupon) => (
              <CouponCard
                key={coupon.id}
                coupon={coupon}
                busy={busy}
                onView={(item) =>
                  openModal("details", item)
                }
                onEdit={(item) =>
                  openModal("edit", item)
                }
                onUsage={(item) =>
                  openModal("usage", item)
                }
                onDelete={(item) =>
                  openModal("delete", item)
                }
                onToggle={(item) =>
                  openModal("status", item)
                }
              />
            ))}
          </section>
        )}

        {/* Pagination */}

        {pagination && (
          <Pagination
            pagination={pagination}
            page={page}
            setPage={setPage}
            busy={couponsQuery.isFetching}
          />
        )}
      </div>

      {/* Create coupon modal */}

      {modal === "create" && (
        <Modal
          title="Create New Coupon"
          subtitle="Configure a new subscription discount."
          onClose={closeModal}
          busy={busy}
        >
          <CouponForm
            onClose={closeModal}
            onSubmit={handleCreateCoupon}
            busy={busy}
          />
        </Modal>
      )}

      {/* Edit coupon modal */}

      {modal === "edit" && selectedCoupon && (
        <Modal
          title="Edit Coupon"
          subtitle={`Update ${selectedCoupon.code}`}
          onClose={closeModal}
          busy={busy}
        >
          <CouponForm
            key={selectedCoupon.id}
            coupon={selectedCoupon}
            onClose={closeModal}
            onSubmit={handleUpdateCoupon}
            busy={busy}
          />
        </Modal>
      )}

      {/* Coupon details modal */}

      {modal === "details" && selectedCoupon && (
        <Modal
          title="Coupon Details"
          subtitle={selectedCoupon.code}
          onClose={closeModal}
        >
          <CouponDetails
            couponId={selectedCoupon.id}
          />
        </Modal>
      )}

      {/* Usage history modal */}

      {modal === "usage" && selectedCoupon && (
        <Modal
          title="Coupon Usage History"
          subtitle={`Track usage of ${selectedCoupon.code}`}
          onClose={closeModal}
          wide
        >
          <CouponUsageHistory
            couponId={selectedCoupon.id}
          />
        </Modal>
      )}

      {/* Status confirmation modal */}

      {modal === "status" && selectedCoupon && (
        <Modal
          title={
            selectedCoupon.isActive
              ? "Disable Coupon"
              : "Enable Coupon"
          }
          onClose={closeModal}
          busy={busy}
        >
          <div className="space-y-5">
            <div
              className={`flex h-14 w-14 items-center justify-center rounded-2xl ${
                selectedCoupon.isActive
                  ? "bg-amber-50 text-amber-600"
                  : "bg-emerald-50 text-emerald-600"
              }`}
            >
              <Power size={28} />
            </div>

            <p className="wrap-break-word text-sm leading-relaxed text-slate-600">
              Are you sure you want to{" "}
              {selectedCoupon.isActive
                ? "disable"
                : "enable"}{" "}
              <strong className="text-slate-900">
                {selectedCoupon.code}
              </strong>
              ?
            </p>

            {selectedCoupon.isActive && (
              <div className="rounded-xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-700">
                Disabling this coupon prevents new
                reservations. Existing reserved
                payment orders and redeemed coupons
                are not automatically cancelled.
              </div>
            )}

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={busy}
                onClick={closeModal}
                className={`${BUTTON_CLASS} border border-slate-200 text-slate-700`}
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={handleUpdateStatus}
                className={`${BUTTON_CLASS} text-white ${
                  selectedCoupon.isActive
                    ? "bg-amber-600 hover:bg-amber-700"
                    : "bg-emerald-600 hover:bg-emerald-700"
                }`}
              >
                {busy ? (
                  <Loader2
                    size={17}
                    className="animate-spin"
                  />
                ) : (
                  <Power size={17} />
                )}

                Confirm
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Delete confirmation modal */}

      {modal === "delete" && selectedCoupon && (
        <Modal
          title="Delete Coupon"
          onClose={closeModal}
          busy={busy}
        >
          <div className="space-y-5">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
              <Trash2 size={27} />
            </div>

            <p className="wrap-break-word text-sm leading-relaxed text-slate-600">
              Are you sure you want to permanently
              delete{" "}
              <strong className="text-slate-900">
                {selectedCoupon.code}
              </strong>
              ?
            </p>

            <div className="rounded-xl border border-rose-100 bg-rose-50 p-3 text-xs leading-relaxed text-rose-700">
              This action cannot be undone.
              Coupons with existing usage history
              cannot be deleted. Disable them instead.
            </div>

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={busy}
                onClick={closeModal}
                className={`${BUTTON_CLASS} border border-slate-200 text-slate-700`}
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={handleDeleteCoupon}
                className={`${BUTTON_CLASS} bg-rose-600 text-white hover:bg-rose-700`}
              >
                {busy ? (
                  <Loader2
                    size={17}
                    className="animate-spin"
                  />
                ) : (
                  <Trash2 size={17} />
                )}

                Delete Coupon
              </button>
            </div>
          </div>
        </Modal>
      )}
    </main>
  );
}
