
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Heart,
  UserRound,
  Mail,
  Phone,
  LockKeyhole,
  Eye,
  EyeOff,
  MapPin,
  CalendarDays,
  ShieldCheck,
  ArrowRight,
  LocateFixed,
  CheckCircle2,
  RefreshCw,
  KeyRound,
} from "lucide-react";

import {
  useRegister,
  useVerifyEmailOtp,
  useResendEmailOtp,
} from "@/hooks/useAuth";

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState("");

  const [submitError, setSubmitError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [showOtpForm, setShowOtpForm] = useState(false);
  const [isEmailVerified, setIsEmailVerified] = useState(false);

  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [otpSuccess, setOtpSuccess] = useState("");

  const {
    mutateAsync: register,
    isPending: isRegistering,
  } = useRegister();

  const {
    mutateAsync: verifyEmailOtp,
    isPending: isVerifyingOtp,
  } = useVerifyEmailOtp();

  const {
    mutateAsync: resendEmailOtp,
    isPending: isResendingOtp,
  } = useResendEmailOtp();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    mobileNumber: "",
    dateOfBirth: "",
    gender: "",
    state: "",
    city: "",
    latitude: "",
    longitude: "",
    password: "",
    confirmPassword: "",
    acceptTerms: false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setSubmitError("");
    setSuccessMessage("");
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser.");
      return;
    }

    setLocationLoading(true);
    setLocationError("");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData((prev) => ({
          ...prev,
          latitude: String(position.coords.latitude),
          longitude: String(position.coords.longitude),
        }));

        setLocationLoading(false);
      },
      () => {
        setLocationError(
          "Unable to access location. Please allow location permission."
        );

        setLocationLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
      }
    );
  };

  // Register Customer
  const handleSubmit = async (e) => {
    e.preventDefault();

    setSubmitError("");
    setSuccessMessage("");

    if (formData.password !== formData.confirmPassword) {
      setSubmitError("Passwords do not match.");
      return;
    }

    if (!formData.acceptTerms) {
      setSubmitError("Please accept the Terms and Privacy Policy.");
      return;
    }

    if (!formData.latitude || !formData.longitude) {
      setSubmitError("Please share your location before registering.");
      return;
    }

    const {
      confirmPassword,
      acceptTerms,
      ...registrationData
    } = formData;

    try {
      const response = await register({
        ...registrationData,
        email: registrationData.email.trim().toLowerCase(),
        mobileNumber: registrationData.mobileNumber.trim(),
        latitude: Number(registrationData.latitude),
        longitude: Number(registrationData.longitude),
      });

      setSuccessMessage(
        response?.message ||
        "OTP sent successfully. Please check your email."
      );

      setShowOtpForm(true);
      setOtp("");
      setOtpError("");
      setOtpSuccess("");

      setFormData((prev) => ({
        ...prev,
        password: "",
        confirmPassword: "",
      }));
    } catch (error) {
      setSubmitError(
        error.response?.data?.message ||
        "Unable to create your account. Please try again."
      );
    }
  };

  // Verify Email OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();

    setOtpError("");
    setOtpSuccess("");

    if (!/^\d{6}$/.test(otp)) {
      setOtpError("Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      const response = await verifyEmailOtp({
        email: formData.email.trim().toLowerCase(),
        otp: otp.trim(),
      });

      setOtpSuccess(
        response?.message || "Email verified successfully."
      );

      setShowOtpForm(false);
      setIsEmailVerified(true);
      setSuccessMessage("Your email has been verified successfully.");
    } catch (error) {
      setOtpError(
        error.response?.data?.message ||
        "Invalid or expired OTP. Please try again."
      );
    }
  };

  // Resend Email OTP
  const handleResendOtp = async () => {
    setOtpError("");
    setOtpSuccess("");

    try {
      const response = await resendEmailOtp({
        email: formData.email.trim().toLowerCase(),
      });

      setOtpSuccess(
        response?.message || "A new OTP has been sent to your email."
      );

      setOtp("");
    } catch (error) {
      setOtpError(
        error.response?.data?.message ||
        "Unable to resend OTP. Please try again."
      );
    }
  };

  const inputClass =
  "h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 disabled:opacity-60";

  const labelClass =
    "mb-2 block text-sm font-semibold text-slate-700";

  return (
    <main className="min-h-dvh w-full bg-linear-to-br from-blue-600 via-indigo-600 to-violet-600 px-0 py-0 sm:px-5 sm:py-5 lg:flex lg:items-center lg:justify-center">
      <div className="mx-auto grid min-h-dvh w-full max-w-6xl grid-cols-1 overflow-hidden border-0 bg-white shadow-xl shadow-slate-900/10 sm:min-h-[calc(100dvh-40px)] sm:rounded-2xl sm:border sm:border-white/30 lg:min-h-170 lg:grid-cols-[0.8fr_1.2fr] lg:rounded-3xl">

        {/* Left Side */}
        <div className="relative hidden overflow-hidden bg-linear-to-br from-blue-700 via-indigo-700 to-violet-800 p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-12">
          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border-40 border-white/10" />
          <div className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full border-50 border-white/10" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
              <Heart size={25} fill="white" />
            </div>

            <span className="text-2xl font-extrabold">
              Rental<span className="text-blue-200">GF</span>
              <span className="text-violet-200">BF</span>
            </span>
          </div>

          <div className="relative z-10 my-12">
            <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wider">
              JOIN OUR COMMUNITY
            </span>

            <h1 className="mt-7 text-4xl font-extrabold leading-tight xl:text-5xl">
              {isEmailVerified ? (
                <>
                  Email
                  <br />
                  <span className="text-blue-200">verified!</span>
                </>
              ) : showOtpForm ? (
                <>
                  Verify your
                  <br />
                  <span className="text-blue-200">email address.</span>
                </>
              ) : (
                <>
                  Create your
                  <br />
                  account and
                  <br />
                  <span className="text-blue-200">connect better.</span>
                </>
              )}
            </h1>

            <p className="mt-6 max-w-sm text-sm leading-7 text-blue-100">
              Join a community built around respectful companionship,
              meaningful experiences and personal safety.
            </p>

            <div className="mt-10 space-y-5">
              {[
                "Discover companionship",
                "Manage your bookings",
                "Create your companion profile",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15">
                    <ShieldCheck size={16} />
                  </span>

                  <span className="text-sm font-medium text-blue-50">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <p className="relative z-10 text-xs text-blue-200">
            For adults aged 18+ only. Non-sexual companionship.
          </p>
        </div>

        {/* Right Side */}
        <div className="px-5 py-7 sm:px-9 sm:py-9 lg:p-10 xl:p-12">

          {/* Mobile Logo */}
          <div className="mb-6 flex items-center justify-center gap-3 lg:hidden">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <Heart size={28} />
            </div>

            <span className="text-xl font-extrabold text-slate-900">
              Rental<span className="text-blue-600">GF</span>
              <span className="text-violet-600">BF</span>
            </span>
          </div>

          {/* Registration Header */}
          <div className="mb-8">
            <p className="text-sm font-bold uppercase tracking-wider text-blue-600">
              {isEmailVerified
                ? "Verification complete"
                : showOtpForm
                  ? "Email verification"
                  : "Get started"}
            </p>

            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
              {isEmailVerified
                ? "Email verified!"
                : showOtpForm
                  ? "Verify your email"
                  : "Create your account"}
            </h2>

            <p className="mt-3 text-sm text-slate-500">
              {isEmailVerified
                ? "Your email address has been successfully verified."
                : showOtpForm
                  ? "Enter the verification code sent to your email address."
                  : "Enter your details to create your customer account."}
            </p>
          </div>

          {/* Registration Form */}
          {!showOtpForm && !isEmailVerified && (
            <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">

              {submitError && (
                <div
                  className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600"
                  role="alert"
                >
                  {submitError}
                </div>
              )}

              {successMessage && (
                <div
                  className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700"
                  role="status"
                >
                  {successMessage}
                </div>
              )}

              {/* Personal Details */}
              <section>
                <h3 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900">
                  <UserRound size={19} className="text-blue-600" />
                  Personal information
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="firstName" className={labelClass}>
                      First name *
                    </label>

                    <input
                      id="firstName"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      placeholder="Enter first name"
                      autoComplete="given-name"
                      required
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="lastName" className={labelClass}>
                      Last name *
                    </label>

                    <input
                      id="lastName"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      placeholder="Enter last name"
                      autoComplete="family-name"
                      required
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="dateOfBirth" className={labelClass}>
                      Date of birth *
                    </label>

                    <div className="relative">
                      <CalendarDays
                        size={18}
                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <input
                        id="dateOfBirth"
                        type="date"
                        name="dateOfBirth"
                        value={formData.dateOfBirth}
                        onChange={handleChange}
                        max={new Date().toISOString().split("T")[0]}
                        required
                        className={`${inputClass} pl-11`}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="gender" className={labelClass}>
                      Gender *
                    </label>

                    <select
                      id="gender"
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                      required
                      className={`${inputClass} appearance-none`}
                    >
                      <option value="">Select gender</option>
                      <option value="MALE">Male</option>
                      <option value="FEMALE">Female</option>
                      <option value="OTHER">Other</option>
                      <option value="PREFER_NOT_TO_SAY">
                        Prefer not to say
                      </option>
                    </select>
                  </div>
                </div>
              </section>

              <div className="h-px bg-slate-100" />

              {/* Contact Details */}
              <section>
                <h3 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900">
                  <Mail size={19} className="text-blue-600" />
                  Contact information
                </h3>

                <div className="space-y-4">
                  <div>
                    <label htmlFor="email" className={labelClass}>
                      Email address *
                    </label>

                    <div className="relative">
                      <Mail
                        size={18}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <input
                        id="email"
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="you@example.com"
                        autoComplete="email"
                        required
                        className={`${inputClass} pl-11`}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="mobileNumber" className={labelClass}>
                      Mobile number *
                    </label>

                    <div className="relative">
                      <Phone
                        size={18}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <input
                        id="mobileNumber"
                        type="tel"
                        name="mobileNumber"
                        value={formData.mobileNumber}
                        onChange={handleChange}
                        placeholder="Enter mobile number"
                        autoComplete="tel"
                        required
                        className={`${inputClass} pl-11`}
                      />
                    </div>
                  </div>
                </div>
              </section>

              <div className="h-px bg-slate-100" />

              {/* Location */}
              <section>
                <h3 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900">
                  <MapPin size={19} className="text-blue-600" />
                  Location information
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="state" className={labelClass}>
                      State *
                    </label>

                    <input
                      id="state"
                      name="state"
                      value={formData.state}
                      onChange={handleChange}
                      placeholder="Enter state"
                      required
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="city" className={labelClass}>
                      City *
                    </label>

                    <input
                      id="city"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="Enter city"
                      required
                      className={inputClass}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={getCurrentLocation}
                  disabled={locationLoading}
                  className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-bold text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <LocateFixed size={18} />

                  {locationLoading
                    ? "Getting your location..."
                    : formData.latitude
                      ? "Location captured"
                      : "Share current location"}
                </button>

                {locationError && (
                  <p className="mt-2 text-xs text-red-600" role="alert">
                    {locationError}
                  </p>
                )}

                {formData.latitude && formData.longitude && (
                  <p className="mt-2 text-xs text-green-600">
                    Location coordinates captured successfully.
                  </p>
                )}

                <p className="mt-2 text-xs leading-5 text-slate-400">
                  Your location is used for relevant local discovery.
                  Browser permission is required to capture coordinates.
                </p>
              </section>

              <div className="h-px bg-slate-100" />

              {/* Password */}
              <section>
                <h3 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900">
                  <LockKeyhole size={19} className="text-blue-600" />
                  Security
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="password" className={labelClass}>
                      Password *
                    </label>

                    <div className="relative">
                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Create password"
                        autoComplete="new-password"
                        minLength={8}
                        required
                        className={`${inputClass} pr-11`}
                      />

                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                      >
                        {showPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="confirmPassword" className={labelClass}>
                      Confirm password *
                    </label>

                    <div className="relative">
                      <input
                        id="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        placeholder="Confirm password"
                        autoComplete="new-password"
                        minLength={8}
                        required
                        className={`${inputClass} pr-11`}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        aria-label={
                          showConfirmPassword ? "Hide password" : "Show password"
                        }
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </section>

              {/* Terms */}
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  name="acceptTerms"
                  checked={formData.acceptTerms}
                  onChange={handleChange}
                  required
                  className="mt-1 h-4 w-4 shrink-0 rounded accent-blue-600"
                />

                <span className="text-xs leading-6 text-slate-500">
                  I confirm that I am at least 18 years old and agree to the{" "}
                  <Link href="/terms" className="font-bold text-blue-600">
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link href="/privacy" className="font-bold text-blue-600">
                    Privacy Policy
                  </Link>.
                </span>
              </label>

              {/* Submit */}
              <button
                type="submit"
                disabled={isRegistering}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-blue-600 to-violet-600 text-sm font-bold text-white shadow-lg shadow-blue-200/60 transition hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isRegistering ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Creating account...
                  </>
                ) : (
                  <>
                    Create account
                    <ArrowRight size={18} />
                  </>
                )}
              </button>

              <p className="text-center text-sm text-slate-600">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-bold text-blue-600 hover:text-violet-600"
                >
                  Login
                </Link>
              </p>

              <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
                <ShieldCheck size={16} />
                Your personal information is protected.
              </div>
            </form>
          )}

          {/* OTP Verification Form */}
          {showOtpForm && (
            <form onSubmit={handleVerifyOtp} className="space-y-5 sm:space-y-6">

              <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <Mail size={20} className="mt-0.5 shrink-0 text-blue-600" />

                  <div>
                    <p className="text-sm font-bold text-blue-900">
                      Verification code sent
                    </p>

                    <p className="mt-1 break-all text-sm text-blue-700">
                      Please check your inbox at {formData.email}
                    </p>
                  </div>
                </div>
              </div>

              {otpError && (
                <div
                  className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600"
                  role="alert"
                >
                  {otpError}
                </div>
              )}

              {otpSuccess && (
                <div
                  className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700"
                  role="status"
                >
                  {otpSuccess}
                </div>
              )}

              <div>
                <label
                  htmlFor="otp"
                  className="mb-3 block text-sm font-semibold text-slate-700"
                >
                  Enter 6-digit OTP
                </label>

                <div className="relative">
                  <KeyRound
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => {
                      setOtp(
                        e.target.value.replace(/\D/g, "").slice(0, 6)
                      );
                      setOtpError("");
                    }}
                    placeholder="Enter OTP"
                    required
                    className={`${inputClass} pl-12 text-center text-xl font-bold tracking-[0.5em]`}
                  />
                </div>

                <p className="mt-2 text-xs text-slate-400">
                  Enter the 6-digit code sent to your email address.
                </p>
              </div>

              <button
                type="submit"
                disabled={isVerifyingOtp || otp.length !== 6}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-blue-600 to-violet-600 text-sm font-bold text-white shadow-lg shadow-blue-200/60 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isVerifyingOtp ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Verifying email...
                  </>
                ) : (
                  <>
                    Verify Email
                    <ArrowRight size={18} />
                  </>
                )}
              </button>

              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-center">
                <p className="text-sm text-slate-500">
                  Didn't receive the verification code?
                </p>

                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={isResendingOtp}
                  className="mt-2 inline-flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-violet-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RefreshCw
                    size={15}
                    className={isResendingOtp ? "animate-spin" : ""}
                  />
                  {isResendingOtp ? "Sending OTP..." : "Resend OTP"}
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowOtpForm(false);
                  setOtp("");
                  setOtpError("");
                  setOtpSuccess("");
                  setSuccessMessage("");
                }}
                className="w-full text-sm font-semibold text-slate-500 hover:text-slate-800"
              >
                Back to registration
              </button>
            </form>
          )}

          {/* Email Verified Screen */}
          {isEmailVerified && (
            <div className="space-y-6 text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-50 text-green-600">
                <CheckCircle2 size={42} />
              </div>

              <div>
                <h3 className="text-xl font-extrabold text-slate-900">
                  Email verified successfully!
                </h3>

                <p className="mt-3 text-sm leading-6 text-slate-500">
                  Your email address{" "}
                  <span className="font-semibold text-slate-700">
                    {formData.email}
                  </span>{" "}
                  has been verified. You can now log in to your account.
                </p>
              </div>

              <Link
                href="/login"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-blue-600 to-violet-600 text-sm font-bold text-white shadow-lg shadow-blue-200/60 transition hover:-translate-y-0.5"
              >
                Continue to Login
                <ArrowRight size={18} />
              </Link>
            </div>
          )}

        </div>
      </div>
    </main>
  );
}
