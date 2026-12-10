"use client";

import { useEffect, useState } from "react";

import {
  Clock3,
  Copy,
  Check,
  ShieldCheck,
  Loader2,
  CalendarCheck,
  KeyRound,
} from "lucide-react";

import { useStartMeetup } from "@/hooks/useBooking";

// ============================================
// HELPER FUNCTIONS
// ============================================

const formatTime = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

// Format countdown as HH:MM:SS

const formatCountdown = (seconds) => {
  const total = Math.max(0, seconds);

  const hours = Math.floor(total / 3600);

  const minutes = Math.floor(
    (total % 3600) / 60
  );

  const remainingSeconds = total % 60;

  return [hours, minutes, remainingSeconds]
    .map((value) =>
      String(value).padStart(2, "0")
    )
    .join(":");
};

// Calculate remaining meetup time

const getRemainingSeconds = (endsAt) => {
  if (!endsAt) return 0;

  const endTime = new Date(endsAt).getTime();

  if (!Number.isFinite(endTime)) {
    return 0;
  }

  return Math.max(
    0,
    Math.ceil((endTime - Date.now()) / 1000)
  );
};

// ============================================
// MEETUP COUNTDOWN COMPONENT
// ============================================

function MeetupCountdown({ booking }) {
  const [remainingSeconds, setRemainingSeconds] =
    useState(() =>
      getRemainingSeconds(booking.meetupEndsAt)
    );

  useEffect(() => {
    const updateCountdown = () => {
      setRemainingSeconds(
        getRemainingSeconds(
          booking.meetupEndsAt
        )
      );
    };

    updateCountdown();

    const timer = setInterval(
      updateCountdown,
      1000
    );

    return () => clearInterval(timer);
  }, [booking.meetupEndsAt]);

  const totalSeconds =
    Number(booking.durationMinutes || 0) * 60;

  const remainingPercentage =
    totalSeconds > 0
      ? Math.min(
          100,
          Math.max(
            0,
            (remainingSeconds / totalSeconds) * 100
          )
        )
      : 0;

  return (
    <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">

      {/* Meetup Status */}

      <div className="flex items-center gap-2 text-sm font-bold text-emerald-700">

        <Clock3 size={18} />

        Meetup in progress

      </div>

      {/* Countdown Timer */}

      <div className="py-5 text-center">

        <p className="text-xs font-medium text-emerald-600">
          Remaining meetup time
        </p>

        <p className="mt-2 text-3xl font-extrabold tracking-wider tabular-nums text-emerald-700 sm:text-4xl">
          {formatCountdown(remainingSeconds)}
        </p>

      </div>

      {/* Progress Bar */}

      <div className="h-2 overflow-hidden rounded-full bg-emerald-100">

        <div
          className="h-full rounded-full bg-emerald-500 transition-all duration-1000"
          style={{
            width: `${remainingPercentage}%`,
          }}
        />

      </div>

      {/* Meetup Timing */}

      <div className="mt-4 grid grid-cols-2 gap-3">

        <div className="rounded-xl bg-white/70 p-3">

          <p className="text-xs text-slate-500">
            Started at
          </p>

          <p className="mt-1 text-sm font-bold text-slate-800">
            {formatTime(
              booking.meetupStartedAt
            )}
          </p>

        </div>

        <div className="rounded-xl bg-white/70 p-3">

          <p className="text-xs text-slate-500">
            Ends at
          </p>

          <p className="mt-1 text-sm font-bold text-slate-800">
            {formatTime(
              booking.meetupEndsAt
            )}
          </p>

        </div>

      </div>

      {/* Waiting for Backend Confirmation */}

      {remainingSeconds === 0 && (
        <div className="mt-3 flex items-center justify-center gap-2 text-xs font-medium text-emerald-700">

          <Loader2
            size={14}
            className="animate-spin"
          />

          Waiting for completion confirmation...

        </div>
      )}

    </div>
  );
}

// ============================================
// MAIN MEETUP COMPONENT
// ============================================

export default function MeetupSection({
  booking,
  isIncoming,
  busy = false,
}) {
  const [meetupCode, setMeetupCode] =
    useState("");

  const [error, setError] = useState("");

  const [copied, setCopied] = useState(false);

  const [
    verificationLocked,
    setVerificationLocked,
  ] = useState(false);

  const startMeetupMutation = useStartMeetup();

  // ============================================
  // RESET STATE WHEN BOOKING CHANGES
  // ============================================

  useEffect(() => {
    setMeetupCode("");
    setError("");
    setCopied(false);
    setVerificationLocked(false);
  }, [booking?.id]);

  // ============================================
  // RESET COPY BUTTON
  // ============================================

  useEffect(() => {
    if (!copied) return;

    const timer = setTimeout(() => {
      setCopied(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, [copied]);

  if (!booking) return null;

  // ============================================
  // COPY MEETUP CODE
  // ============================================

  const handleCopyCode = async () => {
    if (!booking.meetupCode) return;

    try {
      await navigator.clipboard.writeText(
        booking.meetupCode
      );

      setCopied(true);
      setError("");
    } catch {
      setError(
        "Unable to copy. Please copy the code manually."
      );
    }
  };

  // ============================================
  // VERIFY CODE AND START MEETUP
  // ============================================

  const handleStartMeetup = async () => {
    if (
      busy ||
      startMeetupMutation.isPending ||
      verificationLocked
    ) {
      return;
    }

    if (!/^\d{6}$/.test(meetupCode)) {
      setError(
        "Please enter a valid 6-digit meetup code."
      );

      return;
    }

    setError("");

    try {
      await startMeetupMutation.mutateAsync({
        id: booking.id,
        meetupCode,
      });

      setMeetupCode("");

    } catch (error) {

      if (error?.response?.status === 429) {
        setVerificationLocked(true);
      }

      setError(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to start meetup."
      );
    }
  };

  // ============================================
  // ACTIVE MEETUP
  // ============================================

  if (booking.status === "MEETUP_STARTED") {
    return (
      <MeetupCountdown booking={booking} />
    );
  }

  // ============================================
  // COMPLETED MEETUP
  // ============================================

  if (booking.status === "MEETUP_COMPLETED") {
    return (
      <div className="mt-4 rounded-2xl border border-blue-200 bg-blue-50 p-4">

        <div className="flex items-center gap-3">

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">

            <CalendarCheck size={22} />

          </div>

          <div>

            <p className="text-sm font-bold text-blue-700">
              Meetup completed
            </p>

            <p className="mt-1 text-xs text-blue-600">
              Completed at{" "}
              {formatTime(
                booking.meetupCompletedAt
              )}
            </p>

          </div>

        </div>

      </div>
    );
  }

  // ============================================
  // ONLY ACCEPTED BOOKINGS CAN SHOW CODE
  // ============================================

  if (booking.status !== "ACCEPTED") {
    return null;
  }

  // ============================================
  // CUSTOMER VIEW
  // ============================================

  if (!isIncoming) {
    return (
      <div className="mt-4 rounded-2xl border border-blue-200 bg-blue-50 p-4">

        {/* Heading */}

        <div className="flex items-center gap-2 text-sm font-bold text-blue-700">

          <ShieldCheck size={18} />

          Your Meetup Code

        </div>

        {/* Meetup Code */}

        {booking.meetupCode ? (
          <>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-100 bg-white p-4">

              <p className="text-2xl font-extrabold tracking-[0.25em] text-blue-700 sm:text-3xl">

                {booking.meetupCode}

              </p>

              {/* Copy Button */}

              <button
                type="button"
                onClick={handleCopyCode}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition hover:bg-blue-100 active:scale-95"
                aria-label="Copy meetup code"
              >

                {copied ? (
                  <Check size={18} />
                ) : (
                  <Copy size={18} />
                )}

              </button>

            </div>

            <p className="mt-3 text-xs leading-5 text-blue-600">

              Share this code with your companion
              only when you meet in person.

            </p>

          </>
        ) : (
          <p className="mt-3 text-xs text-blue-600">

            Waiting for meetup code...

          </p>
        )}

        {/* Copy Error */}

        {error && (
          <p className="mt-2 text-xs text-red-600">
            {error}
          </p>
        )}

      </div>
    );
  }

  // ============================================
  // COMPANION VIEW
  // ============================================

  return (
    <div className="mt-4 rounded-2xl border border-blue-200 bg-blue-50 p-4">

      {/* Heading */}

      <div className="flex items-center gap-2 text-sm font-bold text-blue-700">

        <KeyRound size={18} />

        Verify Meetup Code

      </div>

      <p className="mt-2 text-xs leading-5 text-blue-600">

        Ask the customer for their 6-digit code
        to start the meetup.

      </p>

      {/* Meetup Code Input */}

      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        aria-label="Meetup verification code"
        maxLength={6}
        value={meetupCode}
        disabled={
          busy ||
          startMeetupMutation.isPending ||
          verificationLocked
        }
        onChange={(event) => {
          setMeetupCode(
            event.target.value
              .replace(/\D/g, "")
              .slice(0, 6)
          );

          setError("");
        }}
        placeholder="000000"
        className="mt-3 h-14 w-full rounded-xl border border-blue-200 bg-white px-4 text-center text-2xl font-bold tracking-[0.3em] text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:opacity-50"
      />

      {/* Verification Error */}

      {error && (
        <p
          role="alert"
          className="mt-2 text-xs font-medium text-red-600"
        >
          {error}
        </p>
      )}

      {/* Start Meetup Button */}

      <button
        type="button"
        onClick={handleStartMeetup}
        disabled={
          meetupCode.length !== 6 ||
          busy ||
          startMeetupMutation.isPending ||
          verificationLocked
        }
        className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-bold text-white transition hover:bg-blue-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
      >

        {startMeetupMutation.isPending ? (
          <>

            <Loader2
              size={18}
              className="animate-spin"
            />

            Verifying...

          </>
        ) : (
          <>

            <ShieldCheck size={18} />

            Start Meetup

          </>
        )}

      </button>

    </div>
  );
}