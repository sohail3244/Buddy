
"use client";

import Image from "next/image";

export default function BuddyLoader({
  message = "Loading your experience...",
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="relative flex min-h-dvh w-full items-center justify-center overflow-hidden bg-linear-to-br from-white via-rose-50/50 to-pink-50 px-4"
    >
      {/* Background Glow */}

      <div className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-pink-200/30 blur-[100px] sm:h-96 sm:w-96" />

      <div className="relative z-10 flex flex-col items-center">

        {/* Animated Logo */}

        <div className="relative flex h-36 w-36 items-center justify-center sm:h-44 sm:w-44">

          {/* Ripple Animation */}

          <div className="buddy-ripple absolute inset-3 rounded-full bg-rose-300/40" />

          <div className="buddy-ripple buddy-ripple-delay absolute inset-3 rounded-full bg-pink-200/40" />

          {/* Original Logo */}

          <div className="buddy-heartbeat relative z-10">

            <Image
              src="/icons/icon-192.png"
              alt=""
              width={120}
              height={120}
              priority
              className="h-24 w-24 object-contain drop-shadow-[0_8px_18px_rgba(225,29,72,0.25)] sm:h-32 sm:w-32"
            />

          </div>

        </div>

        {/* Brand Name */}

        <h1 className="mt-4 bg-linear-to-r from-rose-600 to-pink-500 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-4xl">
          Buddy
        </h1>

        {/* Loading Message */}

        <p className="mt-2 text-center text-xs font-medium tracking-wide text-slate-500 sm:text-sm">
          {message}
        </p>

        {/* Animated Loading Dots */}

        <div
          aria-hidden="true"
          className="mt-6 flex items-center gap-2"
        >
          <span className="buddy-dot h-2 w-2 rounded-full bg-rose-500" />

          <span className="buddy-dot buddy-dot-two h-2 w-2 rounded-full bg-rose-400" />

          <span className="buddy-dot buddy-dot-three h-2 w-2 rounded-full bg-pink-400" />
        </div>

      </div>

      <style jsx>{`
        .buddy-heartbeat {
          animation: buddyHeartbeat 1.4s ease-in-out infinite;
        }

        .buddy-ripple {
          animation: buddyRipple 2s ease-out infinite;
        }

        .buddy-ripple-delay {
          animation-delay: 1s;
        }

        .buddy-dot {
          animation: buddyBounce 1.2s ease-in-out infinite;
        }

        .buddy-dot-two {
          animation-delay: 0.15s;
        }

        .buddy-dot-three {
          animation-delay: 0.3s;
        }

        @keyframes buddyHeartbeat {
          0%,
          100% {
            transform: scale(1);
          }

          15% {
            transform: scale(1.13);
          }

          30% {
            transform: scale(1);
          }

          45% {
            transform: scale(1.09);
          }

          65% {
            transform: scale(1);
          }
        }

        @keyframes buddyRipple {
          0% {
            transform: scale(0.7);
            opacity: 0.6;
          }

          100% {
            transform: scale(1.7);
            opacity: 0;
          }
        }

        @keyframes buddyBounce {
          0%,
          60%,
          100% {
            transform: translateY(0);
            opacity: 0.4;
          }

          30% {
            transform: translateY(-8px);
            opacity: 1;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .buddy-heartbeat,
          .buddy-ripple,
          .buddy-dot {
            animation: none;
          }

          .buddy-ripple {
            opacity: 0;
          }
        }
      `}</style>

    </div>
  );
}
