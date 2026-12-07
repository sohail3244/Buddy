"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";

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
  Camera,
  ImagePlus,
  X,
} from "lucide-react";

import {
  useRegister,
  useVerifyEmailOtp,
  useResendEmailOtp,
} from "@/hooks/useAuth";

import {
  useCreateRegistrationOrder,
  useVerifyRegistrationPayment,
} from "@/hooks/useRegistrationPayment";

import { AuroraText } from "@/components/ui/aurora-text";

// ==================== ERROR HANDLER ====================

const getErrorMessage = (
  error,
  fallback = "Something went wrong. Please try again."
) => {
  const message =
    error?.response?.data?.message ||
    error?.response?.data?.error;

  if (Array.isArray(message)) {
    return message.join(", ") || fallback;
  }

  if (typeof message === "string") {
    return message;
  }

  if (error?.code === "ERR_NETWORK") {
    return "Network error. Please check your internet connection.";
  }

  return error?.message || fallback;
};

// ==================== RAZORPAY SCRIPT ====================

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");

    script.src =
      "https://checkout.razorpay.com/v1/checkout.js";

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};

export default function RegisterPage() {
  // ==================== STATES ====================

  const [showPassword, setShowPassword] = useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [locationLoading, setLocationLoading] =
    useState(false);

  const [showOtpForm, setShowOtpForm] = useState(false);

  const [isEmailVerified, setIsEmailVerified] =
    useState(false);

  const [otp, setOtp] = useState("");

  const [profilePhotoFile, setProfilePhotoFile] =
    useState(null);

  const [galleryPhotoFiles, setGalleryPhotoFiles] =
    useState([]);

  const [selfieFile, setSelfieFile] = useState(null);

  const [cameraOpen, setCameraOpen] = useState(false);

  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [pendingRegistrationId, setPendingRegistrationId] =
    useState("");

  const [isPaymentPending, setIsPaymentPending] =
    useState(false);

  const [isPaymentCompleted, setIsPaymentCompleted] =
    useState(false);

  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);

  const [statesLoading, setStatesLoading] = useState(false);
  const [citiesLoading, setCitiesLoading] = useState(false);

  // ==================== API HOOKS ====================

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

  const {
    mutateAsync: createRegistrationOrder,
    isPending: isCreatingOrder,
  } = useCreateRegistrationOrder();

  const {
    mutateAsync: verifyRegistrationPayment,
    isPending: isVerifyingPayment,
  } = useVerifyRegistrationPayment();

  // ==================== FORM DATA ====================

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

  // ==================== FETCH STATES ====================

  useEffect(() => {
    const controller = new AbortController();

    const fetchStates = async () => {
      setStatesLoading(true);

      try {
        const response = await fetch(
          "https://countriesnow.space/api/v0.1/countries/states",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              country: "India",
            }),
            signal: controller.signal,
          }
        );

        const result = await response.json();

        if (!response.ok || result.error) {
          throw new Error(
            result.msg || "Unable to fetch states."
          );
        }

        if (!controller.signal.aborted) {
          setStates(
            result.data.states
              .map((state) => state.name)
              .sort()
          );
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          toast.error("Unable to load states.", {
            id: "states-error",
          });

          console.error(error);
        }
      } finally {
        if (!controller.signal.aborted) {
          setStatesLoading(false);
        }
      }
    };

    fetchStates();

    return () => controller.abort();
  }, []);

  // ==================== FETCH CITIES ====================

  useEffect(() => {
    setCities([]);

    if (!formData.state) {
      setCitiesLoading(false);
      return;
    }

    const controller = new AbortController();

    const fetchCities = async () => {
      setCitiesLoading(true);

      try {
        const response = await fetch(
          "https://countriesnow.space/api/v0.1/countries/state/cities",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              country: "India",
              state: formData.state,
            }),
            signal: controller.signal,
          }
        );

        const result = await response.json();

        if (!response.ok || result.error) {
          throw new Error(
            result.msg || "Unable to fetch cities."
          );
        }

        if (!controller.signal.aborted) {
          setCities([...new Set(result.data)].sort());
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          toast.error("Unable to load cities.", {
            id: "cities-error",
          });

          console.error(error);
        }
      } finally {
        if (!controller.signal.aborted) {
          setCitiesLoading(false);
        }
      }
    };

    fetchCities();

    return () => controller.abort();
  }, [formData.state]);

  // ==================== CAMERA EFFECT ====================

  useEffect(() => {
    if (
      cameraOpen &&
      videoRef.current &&
      streamRef.current
    ) {
      videoRef.current.srcObject = streamRef.current;

      videoRef.current.play().catch(() => {
        toast.error("Unable to start camera preview.");
      });
    }
  }, [cameraOpen]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current
          .getTracks()
          .forEach((track) => track.stop());

        streamRef.current = null;
      }
    };
  }, []);

  // ==================== INPUT CHANGE ====================

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
      ...(name === "state" ? { city: "" } : {}),
    }));
  };

  // ==================== FRONTEND VALIDATION ====================

  const handleInvalid = (e) => {
    e.preventDefault();

    const field = e.target;

    const firstInvalid =
      field.form?.querySelector(":invalid");

    if (firstInvalid && firstInvalid !== field) {
      return;
    }

    const fieldName =
      field.labels?.[0]?.textContent
        ?.replace("*", "")
        .trim() ||
      field.name ||
      "This field";

    let message = field.validationMessage;

    if (field.name === "acceptTerms") {
      message = "Please accept the Terms and Privacy Policy.";
    } else if (field.validity.valueMissing) {
      message = `${fieldName} is required.`;
    } else if (field.validity.typeMismatch) {
      message = `Please enter a valid ${fieldName.toLowerCase()}.`;
    } else if (field.validity.tooShort) {
      message = `${fieldName} must be at least ${field.minLength} characters.`;
    }

    toast.error(message, {
      id: "form-validation",
    });

    field.focus();
  };

  // ==================== PROFILE PHOTO ====================

  const handleProfilePhotoChange = (e) => {
    const file = e.target.files?.[0] || null;

    if (file && !file.type.startsWith("image/")) {
      toast.error("Please select a valid profile image.");

      e.target.value = "";
      setProfilePhotoFile(null);
      return;
    }

    setProfilePhotoFile(file);
  };

  // ==================== GALLERY PHOTOS ====================

  const handleGalleryPhotosChange = (e) => {
    const files = Array.from(e.target.files || []);

    if (files.length > 5) {
      toast.error(
        "You can select a maximum of 5 gallery photos."
      );

      e.target.value = "";
      setGalleryPhotoFiles([]);
      return;
    }

    const invalidFile = files.find(
      (file) => !file.type.startsWith("image/")
    );

    if (invalidFile) {
      toast.error("Please select valid gallery images.");

      e.target.value = "";
      setGalleryPhotoFiles([]);
      return;
    }

    setGalleryPhotoFiles(files);
  };

  // ==================== START CAMERA ====================

  const startCamera = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      toast.error(
        "Camera access is not supported by your browser."
      );

      return;
    }

    try {
      const stream =
        await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user",
          },
          audio: false,
        });

      if (streamRef.current) {
        streamRef.current
          .getTracks()
          .forEach((track) => track.stop());
      }

      streamRef.current = stream;

      setCameraOpen(true);
    } catch (error) {
      toast.error(
        "Unable to access your camera. Please allow camera permission."
      );

      console.error(error);
    }
  };

  // ==================== STOP CAMERA ====================

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current
        .getTracks()
        .forEach((track) => track.stop());

      streamRef.current = null;
    }

    setCameraOpen(false);
  };

  // ==================== CAPTURE SELFIE ====================

  const captureSelfie = () => {
    const video = videoRef.current;

    if (
      !video ||
      !video.videoWidth ||
      !video.videoHeight
    ) {
      toast.error("Camera is not ready. Please try again.");
      return;
    }

    try {
      const canvas = document.createElement("canvas");

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const context = canvas.getContext("2d");

      if (!context) {
        toast.error("Unable to capture selfie.");
        return;
      }

      context.drawImage(
        video,
        0,
        0,
        canvas.width,
        canvas.height
      );

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            toast.error(
              "Unable to capture selfie. Please try again."
            );

            return;
          }

          const file = new File(
            [blob],
            `verification-selfie-${Date.now()}.jpg`,
            {
              type: "image/jpeg",
            }
          );

          setSelfieFile(file);

          stopCamera();

          toast.success(
            "Verification selfie captured successfully."
          );
        },
        "image/jpeg",
        0.9
      );
    } catch (error) {
      toast.error("Unable to capture selfie.");
      console.error(error);
    }
  };

  // ==================== GET LOCATION ====================

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error(
        "Geolocation is not supported by your browser."
      );

      return;
    }

    setLocationLoading(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData((prev) => ({
          ...prev,
          latitude: String(position.coords.latitude),
          longitude: String(position.coords.longitude),
        }));

        setLocationLoading(false);

        toast.success("Location captured successfully.");
      },
      (error) => {
        setLocationLoading(false);

        if (error.code === 1) {
          toast.error(
            "Location permission denied. Please allow location access."
          );
        } else if (error.code === 2) {
          toast.error("Unable to detect your location.");
        } else if (error.code === 3) {
          toast.error("Location request timed out.");
        } else {
          toast.error("Unable to access your location.");
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
      }
    );
  };

  // ==================== RAZORPAY PAYMENT ====================

  const handleRegistrationPayment = async (
    registrationId
  ) => {
    try {
      const isScriptLoaded = await loadRazorpayScript();

      if (!isScriptLoaded) {
        throw new Error(
          "Unable to load Razorpay Checkout. Please try again."
        );
      }

      const orderResponse =
        await createRegistrationOrder({
          pendingRegistrationId: registrationId,
        });

      const order = orderResponse?.data;

      if (!order?.orderId || !order?.keyId) {
        throw new Error("Invalid payment order response.");
      }

      const options = {
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "RentalGF-BF",
        description: "Customer Registration Verification",
        order_id: order.orderId,

        prefill: {
          name: `${formData.firstName} ${formData.lastName}`,
          email: formData.email.trim().toLowerCase(),
          contact: formData.mobileNumber.trim(),
        },

        theme: {
          color: "#2563EB",
        },

        handler: async (paymentResponse) => {
          try {
            const verificationResponse =
              await verifyRegistrationPayment({
                pendingRegistrationId: registrationId,

                razorpay_order_id:
                  paymentResponse.razorpay_order_id,

                razorpay_payment_id:
                  paymentResponse.razorpay_payment_id,

                razorpay_signature:
                  paymentResponse.razorpay_signature,
              });

            if (
              verificationResponse?.data?.paymentStatus !==
              "PAID"
            ) {
              throw new Error(
                "Payment verification failed."
              );
            }

            setIsPaymentPending(false);
            setIsPaymentCompleted(true);
            setIsEmailVerified(true);

            toast.success(
              "Registration completed successfully."
            );
          } catch (error) {
            toast.error(
              getErrorMessage(
                error,
                "Payment verification failed. Please contact support if money was deducted."
              )
            );
          }
        },

        modal: {
          ondismiss: () => {
            toast.error(
              "Payment was cancelled. You can try again."
            );
          },
        },
      };

      const razorpayInstance = new window.Razorpay(options);

      razorpayInstance.on(
        "payment.failed",
        (response) => {
          toast.error(
            response.error?.description ||
              "Payment failed. Please try again."
          );
        }
      );

      razorpayInstance.open();
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          "Unable to initiate registration payment."
        )
      );
    }
  };

  // ==================== REGISTER CUSTOMER ====================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    if (!formData.acceptTerms) {
      toast.error(
        "Please accept the Terms and Privacy Policy."
      );

      return;
    }

    if (!formData.state || !formData.city) {
      toast.error("Please select your state and city.");
      return;
    }

    if (!formData.latitude || !formData.longitude) {
      toast.error(
        "Please share your location before registering."
      );

      return;
    }

    if (!profilePhotoFile) {
      toast.error("Please select a profile picture.");
      return;
    }

    if (!selfieFile) {
      toast.error(
        "Please capture a live verification selfie."
      );

      return;
    }

    if (galleryPhotoFiles.length > 5) {
      toast.error(
        "You can select a maximum of 5 gallery photos."
      );

      return;
    }

    const {
      confirmPassword,
      acceptTerms,
      ...registrationData
    } = formData;

    const payload = new FormData();

    Object.entries(registrationData).forEach(
      ([key, value]) => {
        payload.append(key, String(value));
      }
    );

    payload.set(
      "email",
      registrationData.email.trim().toLowerCase()
    );

    payload.set(
      "mobileNumber",
      registrationData.mobileNumber.trim()
    );

    payload.set(
      "latitude",
      String(Number(registrationData.latitude))
    );

    payload.set(
      "longitude",
      String(Number(registrationData.longitude))
    );

    payload.append("profilePhoto", profilePhotoFile);

    galleryPhotoFiles.forEach((file) => {
      payload.append("galleryPhotos", file);
    });

    payload.append("verificationSelfie", selfieFile);

    try {
      const response = await register(payload);

      toast.success(
        response?.message ||
          "OTP sent successfully. Please check your email."
      );

      stopCamera();

      setShowOtpForm(true);
      setOtp("");

      setFormData((prev) => ({
        ...prev,
        password: "",
        confirmPassword: "",
      }));
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          "Unable to create your account. Please try again."
        )
      );
    }
  };

  // ==================== VERIFY OTP ====================

  const handleVerifyOtp = async (e) => {
    e.preventDefault();

    if (!/^\d{6}$/.test(otp)) {
      toast.error("Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      const response = await verifyEmailOtp({
        email: formData.email.trim().toLowerCase(),
        otp: otp.trim(),
      });

      const registrationId =
        response?.data?.pendingRegistrationId ||
        response?.pendingRegistrationId;

      if (!registrationId) {
        throw new Error(
          "Registration ID not received after OTP verification."
        );
      }

      setPendingRegistrationId(registrationId);
      setShowOtpForm(false);
      setIsPaymentPending(true);
      setIsEmailVerified(false);

      toast.success(
        "Email verified successfully. Please complete your registration payment."
      );
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          "Unable to verify OTP. Please try again."
        )
      );
    }
  };

  // ==================== RESEND OTP ====================

  const handleResendOtp = async () => {
    try {
      const response = await resendEmailOtp({
        email: formData.email.trim().toLowerCase(),
      });

      toast.success(
        response?.message ||
          "A new OTP has been sent to your email."
      );

      setOtp("");
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          "Unable to resend OTP. Please try again."
        )
      );
    }
  };

  // ==================== UI CLASSES ====================

  const inputClass =
    "h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 disabled:opacity-60";

  const labelClass =
    "mb-2 block text-sm font-semibold text-slate-700";

  const buttonClass =
    "flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-blue-600 to-violet-600 text-sm font-bold text-white shadow-lg shadow-blue-200/60 transition hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60";

  const sectionTitle =
    "mb-4 flex items-center gap-2 text-base font-bold text-slate-900";

  const fileInputClass =
    "block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-50 file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-blue-700 hover:file:bg-blue-100";

  // ==================== JSX UI ====================

  return (
    <main className="min-h-dvh w-full bg-linear-to-br from-blue-600 via-indigo-600 to-violet-600 px-0 py-0 sm:px-5 sm:py-5 lg:flex lg:items-center lg:justify-center">

      <div className="mx-auto grid min-h-dvh w-full max-w-6xl grid-cols-1 overflow-hidden border-0 bg-white shadow-xl shadow-slate-900/10 sm:min-h-[calc(100dvh-40px)] sm:rounded-2xl sm:border sm:border-white/30 lg:min-h-170 lg:grid-cols-[0.8fr_1.2fr] lg:rounded-3xl">

        {/* ================= LEFT SIDE ================= */}

        <div className="relative hidden overflow-hidden bg-linear-to-br from-blue-700 via-indigo-700 to-violet-800 p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-12">

          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border-40 border-white/10" />

          <div className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full border-50 border-white/10" />

          <div className="relative z-10 flex items-center gap-3">

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
              <Heart size={25} fill="white" />
            </div>

            <span className="text-2xl font-extrabold">
              Rental
              <span className="text-blue-200">GF</span>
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
                  <span className="text-blue-200">
                    verified!
                  </span>
                </>
              ) : showOtpForm ? (
                <>
                  Verify your
                  <br />
                  <span className="text-blue-200">
                    email address.
                  </span>
                </>
              ) : (
                <>
                  Create your
                  <br />
                  account and
                  <br />
                  <span className="text-blue-200">
                    connect better.
                  </span>
                </>
              )}

            </h1>

            <p className="mt-6 max-w-sm text-sm leading-7 text-blue-100">
              Join a community built around respectful
              companionship, meaningful experiences and
              personal safety.
            </p>

            <div className="mt-10 space-y-5">

              {[
                "Discover companionship",
                "Manage your bookings",
                "Create your companion profile",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3"
                >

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

        {/* ================= RIGHT SIDE ================= */}

        <div className="px-5 py-7 sm:px-9 sm:py-9 lg:p-10 xl:p-12">

          {/* Mobile Logo */}

          <div className="mb-6 flex items-center justify-start gap-3 lg:hidden">

            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-pink-600">
              <Heart size={28} />
            </div>

            <span className="text-xl font-extrabold text-slate-900">
              <AuroraText>Welcome Buddy</AuroraText>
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

          {/* ================= REGISTRATION FORM ================= */}

          {!showOtpForm &&
            !isEmailVerified &&
            !isPaymentPending && (

              <form
                onSubmit={handleSubmit}
                onInvalid={handleInvalid}
                className="space-y-5 sm:space-y-6"
              >

                {/* Personal Details */}

                <section>

                  <h3 className={sectionTitle}>
                    <UserRound
                      size={19}
                      className="text-blue-600"
                    />
                    Personal information
                  </h3>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                    <div>

                      <label
                        htmlFor="firstName"
                        className={labelClass}
                      >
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

                      <label
                        htmlFor="lastName"
                        className={labelClass}
                      >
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

                      <label
                        htmlFor="dateOfBirth"
                        className={labelClass}
                      >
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
                          max={
                            new Date()
                              .toISOString()
                              .split("T")[0]
                          }
                          required
                          className={`${inputClass} pl-11`}
                        />

                      </div>

                    </div>

                    <div>

                      <label
                        htmlFor="gender"
                        className={labelClass}
                      >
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

                        <option value="">
                          Select gender
                        </option>

                        <option value="MALE">
                          Male
                        </option>

                        <option value="FEMALE">
                          Female
                        </option>

                        <option value="OTHER">
                          Other
                        </option>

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

                  <h3 className={sectionTitle}>
                    <Mail
                      size={19}
                      className="text-blue-600"
                    />
                    Contact information
                  </h3>

                  <div className="space-y-4">

                    <div>

                      <label
                        htmlFor="email"
                        className={labelClass}
                      >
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

                      <label
                        htmlFor="mobileNumber"
                        className={labelClass}
                      >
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

                {/* Location Information */}

                <section>

                  <h3 className={sectionTitle}>
                    <MapPin
                      size={19}
                      className="text-blue-600"
                    />
                    Location information
                  </h3>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                    {/* State Dropdown */}

                    <div>

                      <label
                        htmlFor="state"
                        className={labelClass}
                      >
                        State *
                      </label>

                      <select
                        id="state"
                        name="state"
                        value={formData.state}
                        onChange={handleChange}
                        disabled={statesLoading}
                        required
                        className={inputClass}
                      >

                        <option value="">
                          {statesLoading
                            ? "Loading states..."
                            : "Select state"}
                        </option>

                        {states.map((state) => (
                          <option
                            key={state}
                            value={state}
                          >
                            {state}
                          </option>
                        ))}

                      </select>

                    </div>

                    {/* City Dropdown */}

                    <div>

                      <label
                        htmlFor="city"
                        className={labelClass}
                      >
                        City *
                      </label>

                      <select
                        id="city"
                        name="city"
                        value={formData.city}
                        onChange={handleChange}
                        disabled={
                          !formData.state || citiesLoading
                        }
                        required
                        className={inputClass}
                      >

                        <option value="">

                          {citiesLoading
                            ? "Loading cities..."
                            : !formData.state
                              ? "Select state first"
                              : "Select city"}

                        </option>

                        {cities.map((city) => (
                          <option
                            key={city}
                            value={city}
                          >
                            {city}
                          </option>
                        ))}

                      </select>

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

                  {formData.latitude &&
                    formData.longitude && (

                      <p className="mt-2 text-xs text-green-600">
                        Location coordinates captured
                        successfully.
                      </p>

                    )}

                  <p className="mt-2 text-xs leading-5 text-slate-400">
                    Your location is used for relevant local
                    discovery. Browser permission is required
                    to capture coordinates.
                  </p>

                </section>

                <div className="h-px bg-slate-100" />

                {/* Customer Photos */}

                <section>

                  <h3 className={sectionTitle}>
                    <ImagePlus
                      size={19}
                      className="text-blue-600"
                    />
                    Photos and identity verification
                  </h3>

                  <div className="space-y-5">

                    {/* Profile Picture */}

                    <div>

                      <label
                        htmlFor="profilePhoto"
                        className={labelClass}
                      >
                        Profile picture *
                      </label>

                      <input
                        id="profilePhoto"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleProfilePhotoChange}
                        required={!profilePhotoFile}
                        className={fileInputClass}
                      />

                      {profilePhotoFile && (

                        <div className="mt-3 flex items-center gap-3">

                          <img
                            src={URL.createObjectURL(
                              profilePhotoFile
                            )}
                            alt="Profile preview"
                            className="h-16 w-16 rounded-xl object-cover"
                          />

                          <span className="min-w-0 break-all text-xs text-slate-500">
                            {profilePhotoFile.name}
                          </span>

                          <button
                            type="button"
                            onClick={() => {
                              setProfilePhotoFile(null);

                              const input =
                                document.getElementById(
                                  "profilePhoto"
                                );

                              if (input) input.value = "";
                            }}
                            className="ml-auto rounded-lg p-2 text-red-500 hover:bg-red-50"
                            aria-label="Remove profile picture"
                          >
                            <X size={17} />
                          </button>

                        </div>

                      )}

                    </div>

                    {/* Gallery Photos */}

                    <div>

                      <label
                        htmlFor="galleryPhotos"
                        className={labelClass}
                      >
                        Gallery photos (maximum 5)
                      </label>

                      <input
                        id="galleryPhotos"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        onChange={handleGalleryPhotosChange}
                        className={fileInputClass}
                      />

                      <p className="mt-1 text-xs text-slate-400">
                        Select up to 5 images.
                      </p>

                      {galleryPhotoFiles.length > 0 && (

                        <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-5">

                          {galleryPhotoFiles.map(
                            (file, index) => (

                              <div
                                key={`${file.name}-${index}`}
                                className="relative"
                              >

                                <img
                                  src={URL.createObjectURL(
                                    file
                                  )}
                                  alt={`Gallery preview ${index + 1}`}
                                  className="aspect-square w-full rounded-lg object-cover"
                                />

                                <button
                                  type="button"
                                  onClick={() =>
                                    setGalleryPhotoFiles(
                                      (prev) =>
                                        prev.filter(
                                          (_, fileIndex) =>
                                            fileIndex !== index
                                        )
                                    )
                                  }
                                  className="absolute -right-2 -top-2 rounded-full bg-white p-1 text-red-500 shadow"
                                  aria-label={`Remove gallery photo ${index + 1}`}
                                >
                                  <X size={14} />
                                </button>

                              </div>

                            )
                          )}

                        </div>

                      )}

                    </div>

                    {/* Live Selfie */}

                    <div>

                      <label className={labelClass}>
                        Live verification selfie *
                      </label>

                      {selfieFile ? (

                        <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-3">

                          <CheckCircle2
                            size={22}
                            className="text-green-600"
                          />

                          <div className="min-w-0 flex-1">

                            <p className="text-sm font-semibold text-green-800">
                              Selfie captured
                            </p>

                            <p className="truncate text-xs text-green-700">
                              {selfieFile.name}
                            </p>

                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              setSelfieFile(null)
                            }
                            className="rounded-lg p-2 text-red-500 hover:bg-red-100"
                            aria-label="Remove selfie"
                          >
                            <X size={17} />
                          </button>

                        </div>

                      ) : (

                        <div className="space-y-3">

                          {!cameraOpen ? (

                            <button
                              type="button"
                              onClick={startCamera}
                              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-bold text-blue-700 transition hover:bg-blue-100"
                            >
                              <Camera size={18} />
                              Open camera and capture selfie
                            </button>

                          ) : (

                            <div className="space-y-3">

                              <video
                                ref={videoRef}
                                autoPlay
                                playsInline
                                muted
                                className="max-h-72 w-full rounded-xl bg-slate-900 object-cover"
                              />

                              <div className="flex gap-3">

                                <button
                                  type="button"
                                  onClick={captureSelfie}
                                  className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-700"
                                >
                                  <Camera size={17} />
                                  Capture selfie
                                </button>

                                <button
                                  type="button"
                                  onClick={stopCamera}
                                  className="min-h-11 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                                >
                                  Cancel
                                </button>

                              </div>

                            </div>

                          )}

                        </div>

                      )}

                      <p className="mt-2 text-xs leading-5 text-slate-400">
                        Your selfie is collected for identity
                        verification and should be stored
                        privately. Camera access requires HTTPS
                        or localhost and your permission.
                      </p>

                    </div>

                  </div>

                </section>

                <div className="h-px bg-slate-100" />

                {/* Password Section */}

                <section>

                  <h3 className={sectionTitle}>
                    <LockKeyhole
                      size={19}
                      className="text-blue-600"
                    />
                    Security
                  </h3>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                    <div>

                      <label
                        htmlFor="password"
                        className={labelClass}
                      >
                        Password *
                      </label>

                      <div className="relative">

                        <input
                          id="password"
                          type={
                            showPassword
                              ? "text"
                              : "password"
                          }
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
                          onClick={() =>
                            setShowPassword(!showPassword)
                          }
                          aria-label={
                            showPassword
                              ? "Hide password"
                              : "Show password"
                          }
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

                      <label
                        htmlFor="confirmPassword"
                        className={labelClass}
                      >
                        Confirm password *
                      </label>

                      <div className="relative">

                        <input
                          id="confirmPassword"
                          type={
                            showConfirmPassword
                              ? "text"
                              : "password"
                          }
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
                            setShowConfirmPassword(
                              !showConfirmPassword
                            )
                          }
                          aria-label={
                            showConfirmPassword
                              ? "Hide password"
                              : "Show password"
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

                {/* Terms and Conditions */}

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

                    I confirm that I am at least 18 years old
                    and agree to the{" "}

                    <Link
                      href="/terms"
                      className="font-bold text-blue-600"
                    >
                      Terms of Service
                    </Link>

                    {" "}and{" "}

                    <Link
                      href="/privacy"
                      className="font-bold text-blue-600"
                    >
                      Privacy Policy
                    </Link>

                    .

                  </span>

                </label>

                {/* Register Button */}

                <button
                  type="submit"
                  disabled={isRegistering}
                  className={buttonClass}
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

          {/* ================= OTP VERIFICATION ================= */}

          {showOtpForm && (

            <form
              onSubmit={handleVerifyOtp}
              onInvalid={handleInvalid}
              className="space-y-5 sm:space-y-6"
            >

              <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">

                <div className="flex items-start gap-3">

                  <Mail
                    size={20}
                    className="mt-0.5 shrink-0 text-blue-600"
                  />

                  <div>

                    <p className="text-sm font-bold text-blue-900">
                      Verification code sent
                    </p>

                    <p className="mt-1 break-all text-sm text-blue-700">
                      Please check your inbox at{" "}
                      {formData.email}
                    </p>

                  </div>

                </div>

              </div>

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
                        e.target.value
                          .replace(/\D/g, "")
                          .slice(0, 6)
                      );
                    }}
                    placeholder="Enter OTP"
                    required
                    className={`${inputClass} pl-12 text-center text-xl font-bold tracking-[0.5em]`}
                  />

                </div>

                <p className="mt-2 text-xs text-slate-400">
                  Enter the 6-digit code sent to your email
                  address.
                </p>

              </div>

              <button
                type="submit"
                disabled={
                  isVerifyingOtp || otp.length !== 6
                }
                className={buttonClass}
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
                    className={
                      isResendingOtp ? "animate-spin" : ""
                    }
                  />

                  {isResendingOtp
                    ? "Sending OTP..."
                    : "Resend OTP"}

                </button>

              </div>

              <button
                type="button"
                onClick={() => {
                  setShowOtpForm(false);
                  setOtp("");
                }}
                className="w-full text-sm font-semibold text-slate-500 hover:text-slate-800"
              >
                Back to registration
              </button>

            </form>

          )}

          {/* ================= SUCCESS SCREEN ================= */}

          {isEmailVerified && (

            <div className="space-y-6 text-center">

              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-50 text-green-600">
                <CheckCircle2 size={42} />
              </div>

              <div>

                <h3 className="text-xl font-extrabold text-slate-900">
                  Registration completed successfully!
                </h3>

                <p className="mt-3 text-sm leading-6 text-slate-500">

                  Your email address{" "}

                  <span className="font-semibold text-slate-700">
                    {formData.email}
                  </span>

                  {" "}has been verified. Your registration
                  and ₹10 verification payment have been
                  completed successfully.

                </p>

              </div>

              <Link
                href="/login"
                className={buttonClass}
              >
                Continue to Login
                <ArrowRight size={18} />
              </Link>

            </div>

          )}

          {/* ================= PAYMENT SCREEN ================= */}

          {isPaymentPending && !isPaymentCompleted && (

            <div className="space-y-6 text-center">

              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                <ShieldCheck size={42} />
              </div>

              <div>

                <h3 className="text-xl font-extrabold text-slate-900">
                  Complete Your Registration
                </h3>

                <p className="mt-3 text-sm leading-6 text-slate-500">
                  Your email has been verified. Complete the
                  one-time registration verification payment
                  to activate your account.
                </p>

              </div>

              <div className="rounded-xl border border-blue-100 bg-blue-50 p-5">

                <p className="text-sm font-medium text-blue-700">
                  Registration Verification Charge
                </p>

                <p className="mt-2 text-3xl font-extrabold text-slate-900">
                  ₹10
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  One-time payment
                </p>

              </div>

              <button
                type="button"
                onClick={() =>
                  handleRegistrationPayment(
                    pendingRegistrationId
                  )
                }
                disabled={
                  isCreatingOrder ||
                  isVerifyingPayment ||
                  !pendingRegistrationId
                }
                className={buttonClass}
              >

                {isCreatingOrder || isVerifyingPayment ? (

                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />

                    Processing...
                  </>

                ) : (

                  <>
                    Pay ₹10 & Complete Registration
                    <ArrowRight size={18} />
                  </>

                )}

              </button>

              <p className="text-xs text-slate-400">
                Secure payment powered by Razorpay.
              </p>

            </div>

          )}

        </div>

      </div>

    </main>
  );
}