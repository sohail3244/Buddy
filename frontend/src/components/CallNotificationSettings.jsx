"use client";

import {
  Bell,
  BellOff,
  BellRing,
  Loader2,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

import toast from "react-hot-toast";

import { useNotification } from "@/hooks/useNotification";

export default function CallNotificationSettings() {
  const {
    isSupported,
    permission,
    isDeviceSubscribed,
    activeDevices,
    isLoading,
    isEnabling,
    isDisabling,
    enableNotifications,
    disableNotifications,
    refetchStatus,
  } = useNotification();

  // ==========================================
  // ENABLE NOTIFICATIONS
  // ==========================================

  const handleEnable = async () => {
    try {
      await enableNotifications();

      toast.success(
        "Call notifications enabled successfully"
      );
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to enable notifications"
      );
    } finally {
      await refetchStatus();
    }
  };

  // ==========================================
  // DISABLE NOTIFICATIONS
  // ==========================================

  const handleDisable = async () => {
    try {
      await disableNotifications();

      toast.success(
        "Call notifications disabled"
      );
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to disable notifications"
      );
    } finally {
      await refetchStatus();
    }
  };

  const busy = isEnabling || isDisabling;

  const isBlocked = permission === "denied";

  // ==========================================
  // LOADING UI
  // ==========================================

  if (isLoading) {
    return (
      <div className="mb-5 flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
        <Loader2
          size={20}
          className="animate-spin text-indigo-600"
        />

        <p className="text-sm text-slate-500">
          Checking notification settings...
        </p>
      </div>
    );
  }

  // ==========================================
  // NOTIFICATION SETTINGS UI
  // ==========================================

  return (
    <div className="mb-5 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">

      {/* HEADER */}

      <div className="flex items-start gap-3">

        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
            isDeviceSubscribed
              ? "bg-emerald-50 text-emerald-600"
              : "bg-indigo-50 text-indigo-600"
          }`}
        >
          {isDeviceSubscribed ? (
            <BellRing size={23} />
          ) : (
            <Bell size={23} />
          )}
        </div>

        <div className="min-w-0 flex-1">

          <h3 className="text-sm font-bold text-slate-900 sm:text-base">
            Call Notifications
          </h3>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            Receive incoming call notifications
            even when you are not using Buddy.
          </p>

        </div>

        {/* STATUS BADGE */}

        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
            isDeviceSubscribed
              ? "bg-emerald-50 text-emerald-600"
              : "bg-slate-100 text-slate-500"
          }`}
        >
          {isDeviceSubscribed
            ? "Enabled"
            : "Disabled"}
        </span>

      </div>

      {/* UNSUPPORTED BROWSER */}

      {!isSupported && (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-100 bg-amber-50 p-3">

          <AlertCircle
            size={17}
            className="mt-0.5 shrink-0 text-amber-600"
          />

          <p className="text-xs leading-5 text-amber-700">
            Push notifications are not supported
            on this browser. Use a supported browser
            over HTTPS. On iPhone, install Buddy
            from Safari using Add to Home Screen.
          </p>

        </div>
      )}

      {/* NOTIFICATION PERMISSION BLOCKED */}

      {isSupported && isBlocked && (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-3">

          <BellOff
            size={17}
            className="mt-0.5 shrink-0 text-red-600"
          />

          <div>
            <p className="text-xs font-semibold text-red-700">
              Notifications are blocked
            </p>

            <p className="mt-1 text-xs leading-5 text-red-600">
              Open your browser site settings
              and allow notifications manually.
            </p>
          </div>

        </div>
      )}

      {/* ENABLE / DISABLE BUTTON */}

      {isSupported && !isBlocked && (
        <div className="mt-4">

          {isDeviceSubscribed ? (

            <button
              type="button"
              disabled={busy}
              onClick={handleDisable}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isDisabling ? (
                <Loader2
                  size={18}
                  className="animate-spin"
                />
              ) : (
                <BellOff size={18} />
              )}

              {isDisabling
                ? "Disabling..."
                : "Disable Notifications"}

            </button>

          ) : (

            <button
              type="button"
              disabled={busy}
              onClick={handleEnable}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isEnabling ? (
                <Loader2
                  size={18}
                  className="animate-spin"
                />
              ) : (
                <BellRing size={18} />
              )}

              {isEnabling
                ? "Enabling..."
                : "Enable Notifications"}

            </button>

          )}

        </div>
      )}

      {/* DEVICE INFORMATION */}

      {isDeviceSubscribed && (
        <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50 p-3">

          <div className="flex items-center gap-2">

            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />

            <p className="text-xs font-semibold text-emerald-700">
              Notifications enabled on this device
            </p>

          </div>

          <p className="mt-1 pl-4 text-[11px] text-emerald-600">
            Active devices: {activeDevices}
          </p>

        </div>
      )}

      {/* PRIVACY INFORMATION */}

      <div className="mt-4 flex items-start gap-2 border-t border-slate-100 pt-3">

        <ShieldCheck
          size={15}
          className="mt-0.5 shrink-0 text-indigo-500"
        />

        <p className="text-[11px] leading-5 text-slate-400">
          Notifications are used for incoming calls
          from users with accepted bookings.
          You can disable them anytime.
        </p>

      </div>

    </div>
  );
}