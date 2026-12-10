"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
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
  UploadCloud,
  Images,
  Loader2,
  ArrowLeft,
  CreditCard,
  Info,
  Plus,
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

import {
  useIndianCities,
  useIndianStates,
} from "@/hooks/useLocation";

import { AuroraText } from "@/components/ui/aurora-text";

// ==================== CONSTANTS ====================

const MIN_GALLERY_PHOTOS = 1;
const MAX_GALLERY_PHOTOS = 5;

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const INITIAL_FORM_DATA = {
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
};

// ==================== UI CLASSES ====================

const inputClass =
  "block min-h-12 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-base text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm";

const labelClass =
  "mb-2 block text-sm font-semibold text-slate-700";

const buttonClass =
  "flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-blue-600 to-violet-600 px-4 py-3.5 text-center text-sm font-bold text-white shadow-lg shadow-blue-200/50 transition hover:shadow-xl active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60";

const secondaryButtonClass =
  "flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-3 text-center text-sm font-semibold text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-60";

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

// ==================== IMAGE HELPERS ====================

const getFileKey = (file) => {
  return `${file.name}-${file.size}-${file.lastModified}`;
};

const isValidImage = (file) => {
  return Boolean(
    file && ALLOWED_IMAGE_TYPES.includes(file.type)
  );
};

const formatFileSize = (size) => {
  if (size < 1024) {
    return `${size} B`;
  }

  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`;
  }

  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

// ==================== RAZORPAY SCRIPT ====================

let razorpayScriptPromise = null;

const loadRazorpayScript = () => {
  if (typeof window === "undefined") {
    return Promise.resolve(false);
  }

  if (window.Razorpay) {
    return Promise.resolve(true);
  }

  if (razorpayScriptPromise) {
    return razorpayScriptPromise;
  }

  razorpayScriptPromise = new Promise((resolve) => {
    const script = document.createElement("script");

    script.src =
      "https://checkout.razorpay.com/v1/checkout.js";

    script.async = true;

    script.onload = () => {
      razorpayScriptPromise = null;
      resolve(Boolean(window.Razorpay));
    };

    script.onerror = () => {
      script.remove();
      razorpayScriptPromise = null;
      resolve(false);
    };

    document.body.appendChild(script);
  });

  return razorpayScriptPromise;
};

// ==================== IMAGE PREVIEW ====================

function ImagePreview({
  file,
  alt,
  className = "",
}) {
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    if (!file) {
      setPreviewUrl("");
      return;
    }

    const objectUrl = URL.createObjectURL(file);

    setPreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [file]);

  if (!previewUrl) {
    return (
      <div
        className={`flex items-center justify-center bg-slate-100 ${className}`}
      >
        <Images
          size={22}
          className="text-slate-300"
        />
      </div>
    );
  }

  return (
    <img
      src={previewUrl}
      alt={alt}
      draggable={false}
      className={className}
    />
  );
}

// ==================== SECTION HEADER ====================

function SectionHeader({
  icon: Icon,
  title,
  description,
}) {
  return (
    <div className="mb-4 flex items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
        <Icon size={19} />
      </div>

      <div className="min-w-0">
        <h3 className="text-sm font-bold text-slate-900 sm:text-base">
          {title}
        </h3>

        {description && (
          <p className="mt-1 text-xs leading-5 text-slate-500">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

// ==================== FIELD LABEL ====================

function FieldLabel({
  htmlFor,
  children,
  required = true,
}) {
  return (
    <label
      htmlFor={htmlFor}
      className={labelClass}
    >
      {children}

      {required && (
        <span className="ml-1 text-red-500">
          *
        </span>
      )}
    </label>
  );
}

// ==================== LOADING SPINNER ====================

function LoadingSpinner() {
  return (
    <Loader2
      size={19}
      className="shrink-0 animate-spin"
    />
  );
}

// ==================== GALLERY IMAGE CARD ====================

function GalleryImageCard({
  file,
  index,
  onRemove,
  disabled,
}) {
  return (
    <div className="group relative min-w-0">
      <div className="relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
        <ImagePreview
          file={file}
          alt={`Gallery photo ${index + 1}`}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-linear-to-t from-black/50 to-transparent" />

        <span className="absolute bottom-1.5 left-1.5 rounded-md bg-black/50 px-2 py-1 text-[10px] font-bold text-white">
          {index + 1}
        </span>

        <button
          type="button"
          onClick={onRemove}
          disabled={disabled}
          aria-label={`Remove gallery photo ${index + 1}`}
          className="absolute right-1 top-1 flex h-9 w-9 items-center justify-center rounded-full bg-white text-red-500 shadow-md transition hover:bg-red-500 hover:text-white active:scale-90 disabled:opacity-50"
        >
          <X size={17} />
        </button>
      </div>

      <p
        title={file.name}
        className="mt-1.5 truncate text-[10px] font-medium text-slate-500"
      >
        {file.name}
      </p>

      <p className="text-[10px] text-slate-400">
        {formatFileSize(file.size)}
      </p>
    </div>
  );
}

// ==================== REGISTRATION PROGRESS ====================

function RegistrationProgress({
  currentStep,
  paymentRequired,
}) {
  const steps = [
    {
      id: 1,
      title: "Details",
      icon: UserRound,
    },
    {
      id: 2,
      title: "Verify",
      icon: Mail,
    },
    ...(paymentRequired
      ? [
          {
            id: 3,
            title: "Payment",
            icon: CreditCard,
          },
        ]
      : []),
    {
      id: paymentRequired ? 4 : 3,
      title: "Done",
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="mb-7 rounded-2xl border border-slate-100 bg-slate-50/80 px-2 py-4 sm:px-4">
      <div className="flex items-start">
        {steps.map((step, index) => {
          const Icon = step.icon;

          const isCompleted =
            currentStep > step.id;

          const isCurrent =
            currentStep === step.id;

          return (
            <div
              key={step.id}
              className="relative flex min-w-0 flex-1 flex-col items-center"
            >
              {index < steps.length - 1 && (
                <div
                  className={`absolute left-1/2 top-4 h-0.5 w-full ${
                    isCompleted
                      ? "bg-blue-500"
                      : "bg-slate-200"
                  }`}
                />
              )}

              <div
                className={`relative z-10 flex h-9 w-9 items-center justify-center rounded-full border-2 transition sm:h-10 sm:w-10 ${
                  isCompleted
                    ? "border-green-500 bg-green-500 text-white"
                    : isCurrent
                      ? "border-blue-600 bg-blue-600 text-white shadow-md shadow-blue-200"
                      : "border-slate-200 bg-white text-slate-400"
                }`}
              >
                {isCompleted ? (
                  <CheckCircle2 size={17} />
                ) : (
                  <Icon size={17} />
                )}
              </div>

              <span
                className={`mt-2 text-center text-[10px] font-semibold sm:text-xs ${
                  isCurrent
                    ? "text-blue-600"
                    : isCompleted
                      ? "text-green-600"
                      : "text-slate-400"
                }`}
              >
                {step.title}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ==================== MAIN REGISTER PAGE ====================

export default function RegisterPage() {
  const router = useRouter();

  const registrationPaymentRequired =
    process.env
      .NEXT_PUBLIC_REGISTRATION_PAYMENT_REQUIRED !==
    "false";

  // ==================== STATES ====================

  const [formData, setFormData] = useState({
    ...INITIAL_FORM_DATA,
  });

  const [showPassword, setShowPassword] =
    useState(false);

  const [
    showConfirmPassword,
    setShowConfirmPassword,
  ] = useState(false);

  const [locationLoading, setLocationLoading] =
    useState(false);

  const [showOtpForm, setShowOtpForm] =
    useState(false);

  const [isEmailVerified, setIsEmailVerified] =
    useState(false);

  const [otp, setOtp] = useState("");

  const [profilePhotoFile, setProfilePhotoFile] =
    useState(null);

  const [galleryPhotoFiles, setGalleryPhotoFiles] =
    useState([]);

  const [selfieFile, setSelfieFile] =
    useState(null);

  const [cameraOpen, setCameraOpen] =
    useState(false);

  const [cameraLoading, setCameraLoading] =
    useState(false);

  const [
    pendingRegistrationId,
    setPendingRegistrationId,
  ] = useState("");

  const [isPaymentPending, setIsPaymentPending] =
    useState(false);

  const [
    isPaymentCompleted,
    setIsPaymentCompleted,
  ] = useState(false);

  const [
    isOpeningCheckout,
    setIsOpeningCheckout,
  ] = useState(false);

  // ==================== REFS ====================

  const videoRef = useRef(null);

  const streamRef = useRef(null);

  const profileInputRef = useRef(null);

  const galleryInputRef = useRef(null);

  const galleryFilesRef = useRef([]);

  const submitLockRef = useRef(false);

  const paymentLockRef = useRef(false);

  const cameraRequestRef = useRef(0);

  const pageTopRef = useRef(null);

  // ==================== API HOOKS ====================

  const {
    data: statesResponse,
    isLoading: statesLoading,
    isError: statesError,
    error: statesQueryError,
  } = useIndianStates();

  const states =
    statesResponse?.data?.states || [];

  const {
    data: citiesResponse,
    isLoading: citiesLoading,
    isError: citiesError,
    error: citiesQueryError,
  } = useIndianCities(formData.state);

  const cities =
    citiesResponse?.data?.cities || [];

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

  // ==================== DERIVED VALUES ====================

  const galleryCount = galleryPhotoFiles.length;

  const remainingGallerySlots =
    MAX_GALLERY_PHOTOS - galleryCount;

  const galleryProgress =
    (galleryCount / MAX_GALLERY_PHOTOS) * 100;

  const paymentBusy =
    isOpeningCheckout ||
    isCreatingOrder ||
    isVerifyingPayment;

  const currentStep = isEmailVerified
    ? registrationPaymentRequired
      ? 4
      : 3
    : isPaymentPending
      ? 3
      : showOtpForm
        ? 2
        : 1;

  // ==================== LOCATION API ERRORS ====================

  useEffect(() => {
    if (statesError) {
      toast.error("Unable to load states.", {
        id: "states-error",
      });

      console.error(
        "Failed to load Indian states:",
        statesQueryError
      );
    }
  }, [statesError, statesQueryError]);

  useEffect(() => {
    if (citiesError) {
      toast.error("Unable to load cities.", {
        id: "cities-error",
      });

      console.error(
        "Failed to load Indian cities:",
        citiesQueryError
      );
    }
  }, [citiesError, citiesQueryError]);

  // ==================== SCROLL TO CURRENT STEP ====================

  useEffect(() => {
    pageTopRef.current?.scrollIntoView({
      behavior: "auto",
      block: "start",
    });
  }, [currentStep]);

  // ==================== CAMERA EFFECT ====================

  useEffect(() => {
    if (
      cameraOpen &&
      videoRef.current &&
      streamRef.current
    ) {
      videoRef.current.srcObject =
        streamRef.current;

      videoRef.current.play().catch(() => {
        toast.error(
          "Unable to start camera preview."
        );
      });
    }
  }, [cameraOpen]);

  useEffect(() => {
    return () => {
      cameraRequestRef.current += 1;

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
    const {
      name,
      value,
      type,
      checked,
    } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? checked
          : value,

      ...(name === "state"
        ? { city: "" }
        : {}),
    }));
  };

  // ==================== FRONTEND VALIDATION ====================

  const handleInvalid = (e) => {
    e.preventDefault();

    const field = e.target;

    const firstInvalid =
      field.form?.querySelector(":invalid");

    if (
      firstInvalid &&
      firstInvalid !== field
    ) {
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
      message =
        "Please accept the Terms and Privacy Policy.";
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
    const file =
      e.target.files?.[0] || null;

    e.target.value = "";

    if (!file) return;

    if (!isValidImage(file)) {
      toast.error(
        "Please select a JPG, PNG or WEBP profile image."
      );

      return;
    }

    setProfilePhotoFile(file);
  };

  const handleRemoveProfilePhoto = () => {
    setProfilePhotoFile(null);

    if (profileInputRef.current) {
      profileInputRef.current.value = "";
    }
  };

  // ==================== MULTIPLE GALLERY PHOTOS ====================

  const updateGalleryFiles = (files) => {
    galleryFilesRef.current = files;
    setGalleryPhotoFiles(files);
  };

  const handleGalleryPhotosChange = (e) => {
    const selectedFiles = Array.from(
      e.target.files || []
    );

    // Reset input so the same file can
    // be selected again after removal.

    e.target.value = "";

    if (!selectedFiles.length) {
      return;
    }

    const invalidFile = selectedFiles.find(
      (file) => !isValidImage(file)
    );

    if (invalidFile) {
      toast.error(
        "Please select JPG, PNG or WEBP gallery images."
      );

      return;
    }

    // Keep all previously selected images.

    const previousFiles =
      galleryFilesRef.current;

    const updatedFiles = [
      ...previousFiles,
    ];

    const existingKeys = new Set(
      previousFiles.map(getFileKey)
    );

    let duplicateCount = 0;

    // Add new images without duplicates.

    selectedFiles.forEach((file) => {
      const fileKey = getFileKey(file);

      if (existingKeys.has(fileKey)) {
        duplicateCount += 1;
        return;
      }

      existingKeys.add(fileKey);

      updatedFiles.push(file);
    });

    // Maximum 5 gallery images.

    if (
      updatedFiles.length >
      MAX_GALLERY_PHOTOS
    ) {
      const availableSlots =
        MAX_GALLERY_PHOTOS -
        previousFiles.length;

      toast.error(
        availableSlots > 0
          ? `You can add only ${availableSlots} more photo(s). Maximum 5 gallery photos allowed.`
          : "Maximum 5 gallery photos allowed."
      );

      return;
    }

    const addedCount =
      updatedFiles.length -
      previousFiles.length;

    if (addedCount === 0) {
      toast.error(
        "These photos are already selected."
      );

      return;
    }

    updateGalleryFiles(updatedFiles);

    toast.success(
      `${addedCount} photo(s) added successfully.`,
      {
        id: "gallery-upload-success",
      }
    );

    if (duplicateCount > 0) {
      toast(
        `${duplicateCount} duplicate photo(s) skipped.`,
        {
          icon: "ℹ️",
          id: "gallery-duplicate",
        }
      );
    }
  };

  // ==================== REMOVE GALLERY PHOTO ====================

  const handleRemoveGalleryPhoto = (
    index
  ) => {
    const updatedFiles =
      galleryFilesRef.current.filter(
        (_, fileIndex) =>
          fileIndex !== index
      );

    updateGalleryFiles(updatedFiles);

    if (galleryInputRef.current) {
      galleryInputRef.current.value = "";
    }
  };

  // ==================== CLEAR GALLERY ====================

  const handleClearGallery = () => {
    updateGalleryFiles([]);

    if (galleryInputRef.current) {
      galleryInputRef.current.value = "";
    }
  };

  // ==================== OPEN GALLERY PICKER ====================

  const openGalleryPicker = () => {
    if (
      galleryFilesRef.current.length >=
      MAX_GALLERY_PHOTOS
    ) {
      toast.error(
        "Maximum 5 gallery photos allowed."
      );

      return;
    }

    galleryInputRef.current?.click();
  };

  // ==================== START CAMERA ====================

  const startCamera = async () => {
    if (
      !navigator.mediaDevices?.getUserMedia
    ) {
      toast.error(
        "Camera access is not supported by your browser."
      );

      return;
    }

    if (cameraLoading) {
      return;
    }

    const requestId =
      ++cameraRequestRef.current;

    setCameraLoading(true);

    try {
      const stream =
        await navigator.mediaDevices.getUserMedia(
          {
            video: {
              facingMode: "user",
            },
            audio: false,
          }
        );

      if (
        requestId !==
        cameraRequestRef.current
      ) {
        stream
          .getTracks()
          .forEach((track) => track.stop());

        return;
      }

      if (streamRef.current) {
        streamRef.current
          .getTracks()
          .forEach((track) => track.stop());
      }

      streamRef.current = stream;

      setCameraOpen(true);
    } catch (error) {
      if (
        requestId !==
        cameraRequestRef.current
      ) {
        return;
      }

      toast.error(
        "Unable to access your camera. Please allow camera permission."
      );

      console.error(error);
    } finally {
      if (
        requestId ===
        cameraRequestRef.current
      ) {
        setCameraLoading(false);
      }
    }
  };

  // ==================== STOP CAMERA ====================

  const stopCamera = () => {
    cameraRequestRef.current += 1;

    if (streamRef.current) {
      streamRef.current
        .getTracks()
        .forEach((track) => track.stop());

      streamRef.current = null;
    }

    setCameraOpen(false);
    setCameraLoading(false);
  };

  // ==================== CAPTURE SELFIE ====================

  const captureSelfie = () => {
    const video = videoRef.current;

    if (
      !video ||
      !video.videoWidth ||
      !video.videoHeight
    ) {
      toast.error(
        "Camera is not ready. Please try again."
      );

      return;
    }

    const requestId =
      cameraRequestRef.current;

    try {
      const canvas =
        document.createElement("canvas");

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const context =
        canvas.getContext("2d");

      if (!context) {
        toast.error(
          "Unable to capture selfie."
        );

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
          if (
            requestId !==
            cameraRequestRef.current
          ) {
            return;
          }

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
      toast.error(
        "Unable to capture selfie."
      );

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

          latitude: String(
            position.coords.latitude
          ),

          longitude: String(
            position.coords.longitude
          ),
        }));

        setLocationLoading(false);

        toast.success(
          "Location captured successfully."
        );
      },

      (error) => {
        setLocationLoading(false);

        if (error.code === 1) {
          toast.error(
            "Location permission denied. Please allow location access."
          );
        } else if (error.code === 2) {
          toast.error(
            "Unable to detect your location."
          );
        } else if (error.code === 3) {
          toast.error(
            "Location request timed out."
          );
        } else {
          toast.error(
            "Unable to access your location."
          );
        }
      },

      {
        enableHighAccuracy: true,
        timeout: 10000,
      }
    );
  };

  // ==================== RAZORPAY PAYMENT ====================

  const handleRegistrationPayment =
    async (registrationId) => {
      if (
        paymentLockRef.current ||
        !registrationId
      ) {
        return;
      }

      paymentLockRef.current = true;

      setIsOpeningCheckout(true);

      const releasePaymentLock = () => {
        paymentLockRef.current = false;
        setIsOpeningCheckout(false);
      };

      try {
        const isScriptLoaded =
          await loadRazorpayScript();

        if (!isScriptLoaded) {
          throw new Error(
            "Unable to load Razorpay Checkout. Please try again."
          );
        }

        const orderResponse =
          await createRegistrationOrder({
            pendingRegistrationId:
              registrationId,
          });

        const order =
          orderResponse?.data;

        if (
          !order?.orderId ||
          !order?.keyId
        ) {
          throw new Error(
            "Invalid payment order response."
          );
        }

        const options = {
          key: order.keyId,

          amount: order.amount,

          currency: order.currency,

          name: "RentalGF-BF",

          description:
            "Customer Registration Verification",

          order_id: order.orderId,

          prefill: {
            name: `${formData.firstName} ${formData.lastName}`,

            email: formData.email
              .trim()
              .toLowerCase(),

            contact:
              formData.mobileNumber.trim(),
          },

          theme: {
            color: "#2563EB",
          },

          handler: async (
            paymentResponse
          ) => {
            try {
              const verificationResponse =
                await verifyRegistrationPayment(
                  {
                    pendingRegistrationId:
                      registrationId,

                    razorpay_order_id:
                      paymentResponse.razorpay_order_id,

                    razorpay_payment_id:
                      paymentResponse.razorpay_payment_id,

                    razorpay_signature:
                      paymentResponse.razorpay_signature,
                  }
                );

              if (
                verificationResponse?.data
                  ?.paymentStatus !== "PAID"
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
            } finally {
              releasePaymentLock();
            }
          },

          modal: {
            ondismiss: () => {
              releasePaymentLock();

              toast.error(
                "Payment was cancelled. You can try again."
              );
            },
          },
        };

        const razorpayInstance =
          new window.Razorpay(options);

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
        releasePaymentLock();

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

    if (
      submitLockRef.current ||
      isRegistering
    ) {
      return;
    }

    if (
      formData.password !==
      formData.confirmPassword
    ) {
      toast.error(
        "Passwords do not match."
      );

      return;
    }

    if (!formData.acceptTerms) {
      toast.error(
        "Please accept the Terms and Privacy Policy."
      );

      return;
    }

    if (
      !formData.state ||
      !formData.city
    ) {
      toast.error(
        "Please select your state and city."
      );

      return;
    }

    if (
      !formData.latitude ||
      !formData.longitude
    ) {
      toast.error(
        "Please share your location before registering."
      );

      return;
    }

    if (!profilePhotoFile) {
      toast.error(
        "Please select a profile picture."
      );

      profileInputRef.current?.focus();

      return;
    }

    const selectedGalleryFiles = [
      ...galleryFilesRef.current,
    ];

    // Minimum 1 gallery photo required.

    if (
      selectedGalleryFiles.length <
      MIN_GALLERY_PHOTOS
    ) {
      toast.error(
        "Please upload at least 1 gallery photo."
      );

      document
        .getElementById("gallery-section")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });

      return;
    }

    // Maximum 5 gallery photos allowed.

    if (
      selectedGalleryFiles.length >
      MAX_GALLERY_PHOTOS
    ) {
      toast.error(
        "You can upload a maximum of 5 gallery photos."
      );

      return;
    }

    if (!selfieFile) {
      toast.error(
        "Please capture a live verification selfie."
      );

      return;
    }

    const {
      confirmPassword,
      acceptTerms,
      ...registrationData
    } = formData;

    const payload = new FormData();

    Object.entries(
      registrationData
    ).forEach(([key, value]) => {
      payload.append(
        key,
        String(value)
      );
    });

    payload.set(
      "email",
      registrationData.email
        .trim()
        .toLowerCase()
    );

    payload.set(
      "mobileNumber",
      registrationData.mobileNumber.trim()
    );

    payload.set(
      "latitude",
      String(
        Number(registrationData.latitude)
      )
    );

    payload.set(
      "longitude",
      String(
        Number(registrationData.longitude)
      )
    );

    // Single profile picture.

    payload.append(
      "profilePhoto",
      profilePhotoFile
    );

    // Upload all gallery images.
    // Same field name for each image.

    selectedGalleryFiles.forEach(
      (file) => {
        payload.append(
          "galleryPhotos",
          file
        );
      }
    );

    // Live verification selfie.

    payload.append(
      "verificationSelfie",
      selfieFile
    );

    submitLockRef.current = true;

    try {
      const response =
        await register(payload);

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
    } finally {
      submitLockRef.current = false;
    }
  };

  // ==================== VERIFY OTP ====================

  const handleVerifyOtp = async (e) => {
    e.preventDefault();

    if (isVerifyingOtp) {
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      toast.error(
        "Please enter a valid 6-digit OTP."
      );

      return;
    }

    try {
      const response =
        await verifyEmailOtp({
          email: formData.email
            .trim()
            .toLowerCase(),

          otp: otp.trim(),
        });

      const registrationId =
        response?.data
          ?.pendingRegistrationId ||
        response?.pendingRegistrationId;

      if (!registrationId) {
        throw new Error(
          "Registration ID not received after OTP verification."
        );
      }

      setPendingRegistrationId(
        registrationId
      );

      setShowOtpForm(false);

      if (
        !registrationPaymentRequired
      ) {
        setIsEmailVerified(true);

        setIsPaymentPending(false);

        setIsPaymentCompleted(true);

        toast.success(
          "Registration completed successfully."
        );

        router.replace("/login");

        return;
      }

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
    if (
      isResendingOtp ||
      isVerifyingOtp
    ) {
      return;
    }

    try {
      const response =
        await resendEmailOtp({
          email: formData.email
            .trim()
            .toLowerCase(),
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

  // ==================== PAGE HEADINGS ====================

  const pageTitle = isEmailVerified
    ? "Welcome to Buddy!"
    : isPaymentPending
      ? "Complete registration"
      : showOtpForm
        ? "Verify your email"
        : "Create your account";

  const pageDescription =
    isEmailVerified
      ? "Your account has been created successfully."
      : isPaymentPending
        ? "Complete your one-time verification payment."
        : showOtpForm
          ? "Enter the verification code sent to your email address."
          : "Fill in your details and start your journey with Buddy.";

  // ==================== MAIN JSX ====================

  return (
    <main className="min-h-dvh w-full min-w-0 overflow-x-hidden bg-slate-50 sm:bg-linear-to-br sm:from-blue-600 sm:via-indigo-600 sm:to-violet-600 sm:px-5 sm:py-6 lg:px-8 lg:py-10">
      <div
        ref={pageTopRef}
        className="mx-auto grid min-h-dvh w-full min-w-0 max-w-6xl grid-cols-1 items-stretch overflow-hidden bg-white sm:min-h-0 sm:rounded-3xl sm:shadow-2xl lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]"
      >
        {/* ================= LEFT SIDE ================= */}

        <aside className="relative hidden overflow-hidden bg-linear-to-br from-blue-700 via-indigo-700 to-violet-800 text-white lg:block">
          {/* Decorative Shapes */}

          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border-40 border-white/10" />

          <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full border-50 border-white/10" />

          <div className="sticky top-0 flex min-h-[680px] flex-col justify-between p-8 xl:p-12">
            {/* Desktop Logo */}

            <div className="relative z-10 flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15">
                <Heart
                  size={25}
                  fill="white"
                />
              </div>

              <span className="text-2xl font-extrabold">
                Rental

                <span className="text-blue-200">
                  GF
                </span>

                <span className="text-violet-200">
                  BF
                </span>
              </span>
            </div>

            {/* Left Content */}

            <div className="relative z-10 my-12">
              <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[10px] font-semibold tracking-wider xl:text-xs">
                JOIN OUR COMMUNITY
              </span>

              <h1 className="mt-7 text-4xl font-extrabold leading-tight xl:text-5xl">
                {isEmailVerified ? (
                  <>
                    Welcome to

                    <span className="block text-blue-200">
                      Buddy!
                    </span>
                  </>
                ) : isPaymentPending ? (
                  <>
                    Almost

                    <span className="block text-blue-200">
                      there!
                    </span>
                  </>
                ) : showOtpForm ? (
                  <>
                    Verify your

                    <span className="block text-blue-200">
                      email address.
                    </span>
                  </>
                ) : (
                  <>
                    Create your account and

                    <span className="block text-blue-200">
                      connect better.
                    </span>
                  </>
                )}
              </h1>

              <p className="mt-6 max-w-sm text-sm leading-7 text-blue-100">
                Join a community built around
                respectful companionship,
                meaningful experiences and
                personal safety.
              </p>

              <div className="mt-10 space-y-4">
                {[
                  {
                    title:
                      "Discover companionship",
                    icon: Heart,
                  },
                  {
                    title:
                      "Manage your bookings",
                    icon: CalendarDays,
                  },
                  {
                    title:
                      "Create your companion profile",
                    icon: UserRound,
                  },
                  {
                    title:
                      "Verified customer accounts",
                    icon: ShieldCheck,
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.title}
                      className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15">
                        <Icon size={17} />
                      </span>

                      <span className="text-sm font-medium text-blue-50">
                        {item.title}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="relative z-10 flex items-start gap-2 text-xs leading-5 text-blue-200">
              <ShieldCheck
                size={17}
                className="shrink-0"
              />

              <p>
                For adults aged 18+ only.
                Non-sexual companionship.
              </p>
            </div>
          </div>
        </aside>

        {/* ================= RIGHT SIDE ================= */}

        <div className="min-w-0 px-4 py-6 min-[380px]:px-5 sm:px-9 sm:py-9 lg:px-8 lg:py-10 xl:px-12 xl:py-12">
          {/* Mobile Logo */}

          <div className="mb-7 flex min-w-0 items-center justify-start gap-3 lg:hidden">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-pink-600 sm:h-14 sm:w-14">
              <Heart size={27} />
            </div>

            <div className="min-w-0">
              <span className="block text-xl font-extrabold text-slate-900 sm:text-2xl">
                <AuroraText>
                  Welcome Buddy
                </AuroraText>
              </span>

              <p className="mt-0.5 text-[11px] text-slate-400">
                Connect. Discover. Experience.
              </p>
            </div>
          </div>

          {/* Registration Header */}

          <header className="mb-6">
            <p className="text-[11px] font-bold uppercase tracking-widest text-blue-600 sm:text-xs">
              {isEmailVerified
                ? "Verification complete"
                : isPaymentPending
                  ? "Registration payment"
                  : showOtpForm
                    ? "Email verification"
                    : "Get started"}
            </p>

            <h2 className="mt-2 wrap-break-word text-2xl font-extrabold tracking-tight text-slate-900 min-[380px]:text-3xl sm:text-4xl">
              {pageTitle}
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              {pageDescription}
            </p>
          </header>

          {/* Registration Steps */}

          <RegistrationProgress
            currentStep={currentStep}
            paymentRequired={
              registrationPaymentRequired
            }
          />

          {/* ================= REGISTRATION FORM ================= */}

          {!showOtpForm &&
            !isEmailVerified &&
            !isPaymentPending && (
              <form
                onSubmit={handleSubmit}
                onInvalid={handleInvalid}
                className="space-y-6"
              >
                <fieldset
                  disabled={isRegistering}
                  className="min-w-0 space-y-6 disabled:opacity-80"
                >
                  {/* ================= PERSONAL DETAILS ================= */}

                  <section>
                    <SectionHeader
                      icon={UserRound}
                      title="Personal information"
                      description="Tell us a little about yourself."
                    />

                    <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
                      {/* First Name */}

                      <div className="min-w-0">
                        <FieldLabel htmlFor="firstName">
                          First name
                        </FieldLabel>

                        <input
                          id="firstName"
                          name="firstName"
                          value={
                            formData.firstName
                          }
                          onChange={
                            handleChange
                          }
                          placeholder="Enter first name"
                          autoComplete="given-name"
                          required
                          className={
                            inputClass
                          }
                        />
                      </div>

                      {/* Last Name */}

                      <div className="min-w-0">
                        <FieldLabel htmlFor="lastName">
                          Last name
                        </FieldLabel>

                        <input
                          id="lastName"
                          name="lastName"
                          value={
                            formData.lastName
                          }
                          onChange={
                            handleChange
                          }
                          placeholder="Enter last name"
                          autoComplete="family-name"
                          required
                          className={
                            inputClass
                          }
                        />
                      </div>

                      {/* Date of Birth */}

                      <div className="min-w-0">
                        <FieldLabel htmlFor="dateOfBirth">
                          Date of birth
                        </FieldLabel>

                        <div className="relative min-w-0">
                          <CalendarDays
                            size={18}
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                          />

                          <input
                            id="dateOfBirth"
                            type="date"
                            name="dateOfBirth"
                            value={
                              formData.dateOfBirth
                            }
                            onChange={
                              handleChange
                            }
                            max={
                              new Date()
                                .toISOString()
                                .split("T")[0]
                            }
                            required
                            className={`${inputClass} max-w-full appearance-none pl-10`}
                          />
                        </div>
                      </div>

                      {/* Gender */}

                      <div className="min-w-0">
                        <FieldLabel htmlFor="gender">
                          Gender
                        </FieldLabel>

                        <select
                          id="gender"
                          name="gender"
                          value={
                            formData.gender
                          }
                          onChange={
                            handleChange
                          }
                          required
                          className={
                            inputClass
                          }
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

                  {/* ================= CONTACT DETAILS ================= */}

                  <section>
                    <SectionHeader
                      icon={Mail}
                      title="Contact information"
                      description="Use an active email and mobile number."
                    />

                    <div className="space-y-4">
                      {/* Email */}

                      <div className="min-w-0">
                        <FieldLabel htmlFor="email">
                          Email address
                        </FieldLabel>

                        <div className="relative">
                          <Mail
                            size={18}
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                          />

                          <input
                            id="email"
                            type="email"
                            name="email"
                            value={
                              formData.email
                            }
                            onChange={
                              handleChange
                            }
                            placeholder="you@example.com"
                            autoComplete="email"
                            required
                            className={`${inputClass} pl-10`}
                          />
                        </div>
                      </div>

                      {/* Mobile Number */}

                      <div className="min-w-0">
                        <FieldLabel htmlFor="mobileNumber">
                          Mobile number
                        </FieldLabel>

                        <div className="relative">
                          <Phone
                            size={18}
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                          />

                          <input
                            id="mobileNumber"
                            type="tel"
                            inputMode="tel"
                            name="mobileNumber"
                            value={
                              formData.mobileNumber
                            }
                            onChange={
                              handleChange
                            }
                            placeholder="Enter mobile number"
                            autoComplete="tel"
                            required
                            className={`${inputClass} pl-10`}
                          />
                        </div>
                      </div>
                    </div>
                  </section>

                  <div className="h-px bg-slate-100" />

                  {/* ================= LOCATION ================= */}

                  <section>
                    <SectionHeader
                      icon={MapPin}
                      title="Location information"
                      description="Find companions and experiences near you."
                    />

                    <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
                      {/* State */}

                      <div className="min-w-0">
                        <FieldLabel htmlFor="state">
                          State
                        </FieldLabel>

                        <select
                          id="state"
                          name="state"
                          value={
                            formData.state
                          }
                          onChange={
                            handleChange
                          }
                          disabled={
                            statesLoading
                          }
                          required
                          className={
                            inputClass
                          }
                        >
                          <option value="">
                            {statesLoading
                              ? "Loading states..."
                              : "Select state"}
                          </option>

                          {states.map(
                            (state) => (
                              <option
                                key={state}
                                value={state}
                              >
                                {state}
                              </option>
                            )
                          )}
                        </select>
                      </div>

                      {/* City */}

                      <div className="min-w-0">
                        <FieldLabel htmlFor="city">
                          City
                        </FieldLabel>

                        <select
                          id="city"
                          name="city"
                          value={
                            formData.city
                          }
                          onChange={
                            handleChange
                          }
                          disabled={
                            !formData.state ||
                            citiesLoading
                          }
                          required
                          className={
                            inputClass
                          }
                        >
                          <option value="">
                            {citiesLoading
                              ? "Loading cities..."
                              : !formData.state
                                ? "Select state first"
                                : "Select city"}
                          </option>

                          {cities.map(
                            (city) => (
                              <option
                                key={city}
                                value={city}
                              >
                                {city}
                              </option>
                            )
                          )}
                        </select>
                      </div>
                    </div>

                    {/* Current Location */}

                    <button
                      type="button"
                      onClick={
                        getCurrentLocation
                      }
                      disabled={
                        locationLoading
                      }
                      className={`mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border px-3 py-3 text-center text-sm font-bold transition disabled:opacity-60 ${
                        formData.latitude &&
                        formData.longitude
                          ? "border-green-200 bg-green-50 text-green-700 hover:bg-green-100"
                          : "border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100"
                      }`}
                    >
                      {locationLoading ? (
                        <LoadingSpinner />
                      ) : formData.latitude &&
                        formData.longitude ? (
                        <CheckCircle2
                          size={18}
                          className="shrink-0"
                        />
                      ) : (
                        <LocateFixed
                          size={18}
                          className="shrink-0"
                        />
                      )}

                      <span>
                        {locationLoading
                          ? "Getting your location..."
                          : formData.latitude &&
                              formData.longitude
                            ? "Location captured"
                            : "Share current location"}
                      </span>
                    </button>

                    {formData.latitude &&
                      formData.longitude && (
                        <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-green-600">
                          <CheckCircle2
                            size={14}
                            className="shrink-0"
                          />

                          Location coordinates
                          captured successfully.
                        </div>
                      )}

                    <div className="mt-3 flex items-start gap-2 text-xs leading-5 text-slate-400">
                      <Info
                        size={15}
                        className="mt-0.5 shrink-0"
                      />

                      <p>
                        Your location is used for
                        relevant local discovery.
                        Browser permission is
                        required.
                      </p>
                    </div>
                  </section>

                  <div className="h-px bg-slate-100" />

                  {/* ================= CUSTOMER PHOTOS ================= */}

                  <section>
                    <SectionHeader
                      icon={Images}
                      title="Photos and verification"
                      description="Add your profile picture, gallery photos and verification selfie."
                    />

                    <div className="space-y-5">
                      {/* ================= PROFILE PICTURE ================= */}

                      <div className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-5">
                        <FieldLabel htmlFor="profilePhoto">
                          Profile picture
                        </FieldLabel>

                        <input
                          ref={
                            profileInputRef
                          }
                          id="profilePhoto"
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={
                            handleProfilePhotoChange
                          }
                          className="sr-only"
                        />

                        <div className="flex flex-col items-center gap-4 min-[380px]:flex-row">
                          {/* Profile Preview */}

                          <div className="relative h-24 w-24 shrink-0 sm:h-28 sm:w-28">
                            {profilePhotoFile ? (
                              <>
                                <ImagePreview
                                  file={
                                    profilePhotoFile
                                  }
                                  alt="Profile preview"
                                  className="h-full w-full rounded-2xl border border-slate-200 object-cover"
                                />

                                <button
                                  type="button"
                                  onClick={
                                    handleRemoveProfilePhoto
                                  }
                                  aria-label="Remove profile picture"
                                  className="absolute -right-1 -top-1 flex h-9 w-9 items-center justify-center rounded-full bg-white text-red-500 shadow-md hover:bg-red-50"
                                >
                                  <X size={17} />
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  profileInputRef.current?.click()
                                }
                                aria-label="Upload profile picture"
                                className="flex h-full w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50 text-blue-500 transition hover:bg-blue-100"
                              >
                                <UserRound
                                  size={31}
                                />

                                <Plus size={17} />
                              </button>
                            )}
                          </div>

                          {/* Profile Upload Info */}

                          <div className="w-full min-w-0 flex-1 text-center min-[380px]:text-left">
                            <p className="text-sm font-bold text-slate-800">
                              {profilePhotoFile
                                ? "Profile photo added"
                                : "Upload profile photo"}
                            </p>

                            {profilePhotoFile ? (
                              <>
                                <p
                                  title={
                                    profilePhotoFile.name
                                  }
                                  className="mt-1 truncate text-xs text-slate-500"
                                >
                                  {
                                    profilePhotoFile.name
                                  }
                                </p>

                                <p className="mt-1 text-[11px] text-slate-400">
                                  {formatFileSize(
                                    profilePhotoFile.size
                                  )}
                                </p>
                              </>
                            ) : (
                              <p className="mt-1 text-xs leading-5 text-slate-500">
                                Choose a clear photo
                                of yourself.
                              </p>
                            )}

                            <button
                              type="button"
                              onClick={() =>
                                profileInputRef.current?.click()
                              }
                              className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-50 px-3 py-2.5 text-xs font-bold text-blue-700 transition hover:bg-blue-100 min-[380px]:w-auto"
                            >
                              <UploadCloud
                                size={16}
                              />

                              {profilePhotoFile
                                ? "Change photo"
                                : "Choose photo"}
                            </button>
                          </div>
                        </div>

                        <p className="mt-3 text-[11px] leading-5 text-slate-400">
                          Supported formats:
                          JPG, PNG and WEBP.
                        </p>
                      </div>

                      {/* ================= MULTIPLE GALLERY PHOTOS ================= */}

                      <div
                        id="gallery-section"
                        className="scroll-mt-6 rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-5"
                      >
                        {/* Gallery Heading */}

                        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                          <div>
                            <label
                              htmlFor="galleryPhotos"
                              className="text-sm font-bold text-slate-800"
                            >
                              Gallery photos

                              <span className="ml-1 text-red-500">
                                *
                              </span>
                            </label>

                            <p className="mt-1 text-[11px] text-slate-500">
                              Minimum 1, maximum 5
                              photos
                            </p>
                          </div>

                          {/* Gallery Counter */}

                          <span
                            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${
                              galleryCount ===
                              MAX_GALLERY_PHOTOS
                                ? "bg-green-50 text-green-700"
                                : "bg-blue-50 text-blue-700"
                            }`}
                          >
                            {galleryCount}/
                            {MAX_GALLERY_PHOTOS}
                          </span>
                        </div>

                        {/* Progress Bar */}

                        <div
                          role="progressbar"
                          aria-label="Gallery photo count"
                          aria-valuemin={0}
                          aria-valuemax={
                            MAX_GALLERY_PHOTOS
                          }
                          aria-valuenow={
                            galleryCount
                          }
                          className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-100"
                        >
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              galleryCount ===
                              MAX_GALLERY_PHOTOS
                                ? "bg-green-500"
                                : "bg-linear-to-r from-blue-500 to-violet-500"
                            }`}
                            style={{
                              width: `${galleryProgress}%`,
                            }}
                          />
                        </div>

                        {/* Hidden Multiple Input */}

                        <input
                          ref={
                            galleryInputRef
                          }
                          id="galleryPhotos"
                          name="galleryPhotos"
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          multiple
                          onChange={
                            handleGalleryPhotosChange
                          }
                          disabled={
                            galleryCount >=
                              MAX_GALLERY_PHOTOS ||
                            isRegistering
                          }
                          className="sr-only"
                        />

                        {/* Empty Gallery Upload Area */}

                        {galleryCount === 0 && (
                          <button
                            type="button"
                            onClick={
                              openGalleryPicker
                            }
                            className="mt-4 flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/50 px-3 py-7 text-center transition hover:border-blue-400 hover:bg-blue-50 active:scale-[0.99] sm:py-9"
                          >
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                              <UploadCloud
                                size={26}
                              />
                            </div>

                            <p className="mt-3 text-sm font-bold text-blue-700">
                              Tap to upload photos
                            </p>

                            <p className="mt-1 text-xs leading-5 text-slate-500">
                              Select multiple photos
                              at once or add them
                              one by one.
                            </p>

                            <span className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white">
                              <ImagePlus
                                size={16}
                              />

                              Choose photos
                            </span>
                          </button>
                        )}

                        {/* Selected Gallery Images */}

                        {galleryCount > 0 && (
                          <div className="mt-4 grid min-w-0 grid-cols-2 gap-3 min-[380px]:grid-cols-3 sm:grid-cols-4 xl:grid-cols-5">
                            {galleryPhotoFiles.map(
                              (file, index) => (
                                <GalleryImageCard
                                  key={getFileKey(
                                    file
                                  )}
                                  file={file}
                                  index={index}
                                  disabled={
                                    isRegistering
                                  }
                                  onRemove={() =>
                                    handleRemoveGalleryPhoto(
                                      index
                                    )
                                  }
                                />
                              )
                            )}

                            {/* Add More Photos */}

                            {galleryCount <
                              MAX_GALLERY_PHOTOS && (
                              <button
                                type="button"
                                onClick={
                                  openGalleryPicker
                                }
                                className="flex aspect-square min-w-0 flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-blue-200 bg-blue-50/50 p-2 text-blue-600 transition hover:border-blue-500 hover:bg-blue-50 active:scale-95"
                              >
                                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100">
                                  <ImagePlus
                                    size={22}
                                  />
                                </div>

                                <span className="text-center text-xs font-bold">
                                  Add more
                                </span>

                                <span className="text-center text-[10px] text-blue-400">
                                  {
                                    remainingGallerySlots
                                  }{" "}
                                  left
                                </span>
                              </button>
                            )}
                          </div>
                        )}

                        {/* Gallery Actions */}

                        {galleryCount > 0 && (
                          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-green-600">
                              <CheckCircle2
                                size={15}
                                className="shrink-0"
                              />

                              {galleryCount}{" "}
                              photo(s) selected
                            </div>

                            <button
                              type="button"
                              onClick={
                                handleClearGallery
                              }
                              className="inline-flex min-h-10 items-center gap-1 rounded-lg px-2 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-50"
                            >
                              <X size={14} />

                              Remove all
                            </button>
                          </div>
                        )}

                        {/* Gallery Instructions */}

                        <div
                          aria-live="polite"
                          className="mt-3 space-y-2"
                        >
                          {galleryCount === 0 ? (
                            <p className="flex items-start gap-1.5 text-xs font-medium leading-5 text-amber-600">
                              <Info
                                size={14}
                                className="mt-0.5 shrink-0"
                              />

                              At least 1 gallery
                              photo is required.
                            </p>
                          ) : galleryCount ===
                            MAX_GALLERY_PHOTOS ? (
                            <p className="flex items-start gap-1.5 text-xs font-medium leading-5 text-green-600">
                              <CheckCircle2
                                size={15}
                                className="mt-0.5 shrink-0"
                              />

                              Maximum 5 photos
                              added successfully.
                            </p>
                          ) : (
                            <p className="text-xs leading-5 text-slate-500">
                              You can add{" "}
                              {
                                remainingGallerySlots
                              }{" "}
                              more photo(s).
                            </p>
                          )}

                          <p className="text-[11px] leading-5 text-slate-400">
                            Supported formats:
                            JPG, PNG and WEBP.
                            Use clear and recent
                            photos.
                          </p>
                        </div>
                      </div>

                      {/* ================= LIVE SELFIE ================= */}

                      <div className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-5">
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                          <label className="text-sm font-bold text-slate-800">
                            Live verification
                            selfie

                            <span className="ml-1 text-red-500">
                              *
                            </span>
                          </label>

                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-500">
                            <LockKeyhole
                              size={11}
                            />

                            Private
                          </span>
                        </div>

                        {selfieFile ? (
                          /* Captured Selfie */

                          <div className="flex min-w-0 items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-3">
                            <ImagePreview
                              file={
                                selfieFile
                              }
                              alt="Verification selfie"
                              className="h-16 w-16 shrink-0 rounded-xl object-cover sm:h-20 sm:w-20"
                            />

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                <CheckCircle2
                                  size={16}
                                  className="shrink-0 text-green-600"
                                />

                                <p className="text-xs font-bold text-green-800 sm:text-sm">
                                  Selfie captured
                                </p>
                              </div>

                              <p className="mt-1 text-[11px] leading-5 text-green-700">
                                Verification photo
                                ready.
                              </p>

                              <button
                                type="button"
                                onClick={() =>
                                  setSelfieFile(
                                    null
                                  )
                                }
                                className="mt-1 min-h-9 text-xs font-bold text-blue-600"
                              >
                                Retake selfie
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                setSelfieFile(
                                  null
                                )
                              }
                              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-red-500 hover:bg-red-100"
                              aria-label="Remove selfie"
                            >
                              <X size={18} />
                            </button>
                          </div>
                        ) : !cameraOpen ? (
                          /* Open Camera */

                          <div className="rounded-xl border border-dashed border-blue-200 bg-blue-50/40 p-4 text-center">
                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                              <Camera
                                size={25}
                              />
                            </div>

                            <p className="mt-3 text-sm font-bold text-slate-800">
                              Capture a live
                              selfie
                            </p>

                            <p className="mt-1 text-xs leading-5 text-slate-500">
                              Position your face
                              clearly in the
                              camera.
                            </p>

                            <button
                              type="button"
                              onClick={
                                startCamera
                              }
                              disabled={
                                cameraLoading
                              }
                              className={`${secondaryButtonClass} mt-4`}
                            >
                              {cameraLoading ? (
                                <LoadingSpinner />
                              ) : (
                                <Camera
                                  size={18}
                                  className="shrink-0"
                                />
                              )}

                              {cameraLoading
                                ? "Opening camera..."
                                : "Open camera"}
                            </button>
                          </div>
                        ) : (
                          /* Live Camera Preview */

                          <div className="space-y-3">
                            <div className="relative overflow-hidden rounded-xl bg-slate-900">
                              <video
                                ref={
                                  videoRef
                                }
                                autoPlay
                                playsInline
                                muted
                                className="aspect-4/3 max-h-80 w-full object-contain"
                              />

                              <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-black/50 px-2.5 py-1.5 text-[10px] font-semibold text-white">
                                <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />

                                LIVE
                              </div>
                            </div>

                            <div className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-[1fr_auto]">
                              <button
                                type="button"
                                onClick={
                                  captureSelfie
                                }
                                className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-3 py-3 text-sm font-bold text-white hover:bg-blue-700"
                              >
                                <Camera
                                  size={17}
                                />

                                Capture selfie
                              </button>

                              <button
                                type="button"
                                onClick={
                                  stopCamera
                                }
                                className="min-h-12 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        )}

                        <div className="mt-3 flex items-start gap-2 text-[11px] leading-5 text-slate-400">
                          <ShieldCheck
                            size={15}
                            className="mt-0.5 shrink-0"
                          />

                          <p>
                            Your selfie is
                            collected for identity
                            verification and should
                            be stored privately.
                            Camera access requires
                            HTTPS or localhost and
                            your permission.
                          </p>
                        </div>
                      </div>
                    </div>
                  </section>

                  <div className="h-px bg-slate-100" />

                  {/* ================= SECURITY ================= */}

                  <section>
                    <SectionHeader
                      icon={LockKeyhole}
                      title="Account security"
                      description="Create a strong password for your account."
                    />

                    <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
                      {/* Password */}

                      <div className="min-w-0">
                        <FieldLabel htmlFor="password">
                          Password
                        </FieldLabel>

                        <div className="relative">
                          <input
                            id="password"
                            type={
                              showPassword
                                ? "text"
                                : "password"
                            }
                            name="password"
                            value={
                              formData.password
                            }
                            onChange={
                              handleChange
                            }
                            placeholder="Create password"
                            autoComplete="new-password"
                            minLength={8}
                            required
                            className={`${inputClass} pr-12`}
                          />

                          <button
                            type="button"
                            onClick={() =>
                              setShowPassword(
                                (prev) => !prev
                              )
                            }
                            aria-label={
                              showPassword
                                ? "Hide password"
                                : "Show password"
                            }
                            className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-blue-600"
                          >
                            {showPassword ? (
                              <EyeOff
                                size={18}
                              />
                            ) : (
                              <Eye size={18} />
                            )}
                          </button>
                        </div>

                        <p className="mt-2 text-[11px] text-slate-400">
                          Minimum 8 characters.
                        </p>
                      </div>

                      {/* Confirm Password */}

                      <div className="min-w-0">
                        <FieldLabel htmlFor="confirmPassword">
                          Confirm password
                        </FieldLabel>

                        <div className="relative">
                          <input
                            id="confirmPassword"
                            type={
                              showConfirmPassword
                                ? "text"
                                : "password"
                            }
                            name="confirmPassword"
                            value={
                              formData.confirmPassword
                            }
                            onChange={
                              handleChange
                            }
                            placeholder="Confirm password"
                            autoComplete="new-password"
                            minLength={8}
                            required
                            className={`${inputClass} pr-12`}
                          />

                          <button
                            type="button"
                            onClick={() =>
                              setShowConfirmPassword(
                                (prev) => !prev
                              )
                            }
                            aria-label={
                              showConfirmPassword
                                ? "Hide password"
                                : "Show password"
                            }
                            className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-blue-600"
                          >
                            {showConfirmPassword ? (
                              <EyeOff
                                size={18}
                              />
                            ) : (
                              <Eye size={18} />
                            )}
                          </button>
                        </div>

                        {formData.confirmPassword && (
                          <p
                            className={`mt-2 flex items-center gap-1 text-[11px] font-medium ${
                              formData.password ===
                              formData.confirmPassword
                                ? "text-green-600"
                                : "text-red-500"
                            }`}
                          >
                            {formData.password ===
                            formData.confirmPassword ? (
                              <>
                                <CheckCircle2
                                  size={13}
                                />

                                Passwords match
                              </>
                            ) : (
                              <>
                                <X size={13} />

                                Passwords do not
                                match
                              </>
                            )}
                          </p>
                        )}
                      </div>
                    </div>
                  </section>

                  {/* ================= TERMS ================= */}

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:p-4">
                    <label className="flex cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        name="acceptTerms"
                        checked={
                          formData.acceptTerms
                        }
                        onChange={
                          handleChange
                        }
                        required
                        className="mt-1 h-5 w-5 shrink-0 rounded accent-blue-600"
                      />

                      <span className="text-xs leading-6 text-slate-600">
                        I confirm that I am at
                        least 18 years old and
                        agree to the{" "}

                        <Link
                          href="/terms"
                          className="font-bold text-blue-600 hover:underline"
                        >
                          Terms of Service
                        </Link>

                        {" "}and{" "}

                        <Link
                          href="/privacy"
                          className="font-bold text-blue-600 hover:underline"
                        >
                          Privacy Policy
                        </Link>
                        .
                      </span>
                    </label>
                  </div>
                </fieldset>

                {/* ================= REGISTER BUTTON ================= */}

                <button
                  type="submit"
                  disabled={
                    isRegistering ||
                    cameraLoading ||
                    locationLoading
                  }
                  className={buttonClass}
                >
                  {isRegistering ? (
                    <>
                      <LoadingSpinner />

                      Creating account...
                    </>
                  ) : (
                    <>
                      Create account

                      <ArrowRight
                        size={18}
                        className="shrink-0"
                      />
                    </>
                  )}
                </button>

                {/* Login Link */}

                <p className="text-center text-sm leading-6 text-slate-600">
                  Already have an account?{" "}

                  <Link
                    href="/login"
                    className="font-bold text-blue-600 hover:text-violet-600"
                  >
                    Login
                  </Link>
                </p>

                {/* Security Note */}

                <div className="flex items-center justify-center gap-2 text-center text-xs leading-5 text-slate-400">
                  <ShieldCheck
                    size={16}
                    className="shrink-0"
                  />

                  Your personal information
                  should be kept secure.
                </div>
              </form>
            )}

          {/* ================= OTP VERIFICATION ================= */}

          {showOtpForm && (
            <form
              onSubmit={
                handleVerifyOtp
              }
              onInvalid={
                handleInvalid
              }
              className="space-y-5 sm:space-y-6"
            >
              {/* OTP Icon */}

              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-blue-50 text-blue-600">
                <Mail size={36} />
              </div>

              {/* Email Info */}

              <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <Mail
                    size={20}
                    className="mt-0.5 shrink-0 text-blue-600"
                  />

                  <div className="min-w-0">
                    <p className="text-sm font-bold text-blue-900">
                      Verification code sent
                    </p>

                    <p className="mt-1 break-all text-sm leading-6 text-blue-700">
                      Please check your inbox
                      at{" "}

                      <span className="font-semibold">
                        {formData.email}
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              {/* OTP Input */}

              <div>
                <FieldLabel htmlFor="otp">
                  Enter 6-digit OTP
                </FieldLabel>

                <div className="relative">
                  <KeyRound
                    size={19}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="otp"
                    name="otp"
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
                    placeholder="000000"
                    required
                    disabled={
                      isVerifyingOtp
                    }
                    className={`${inputClass} min-h-16 pl-10 pr-4 text-center text-xl font-bold tracking-[0.35em] sm:text-2xl sm:tracking-[0.5em]`}
                  />
                </div>

                <p className="mt-2 text-xs leading-5 text-slate-400">
                  Enter the 6-digit code sent
                  to your email address.
                </p>
              </div>

              {/* Verify Button */}

              <button
                type="submit"
                disabled={
                  isVerifyingOtp ||
                  otp.length !== 6
                }
                className={buttonClass}
              >
                {isVerifyingOtp ? (
                  <>
                    <LoadingSpinner />

                    Verifying email...
                  </>
                ) : (
                  <>
                    Verify Email

                    <ArrowRight size={18} />
                  </>
                )}
              </button>

              {/* Resend OTP */}

              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-center">
                <p className="text-sm leading-6 text-slate-500">
                  Didn't receive the
                  verification code?
                </p>

                <button
                  type="button"
                  onClick={
                    handleResendOtp
                  }
                  disabled={
                    isResendingOtp ||
                    isVerifyingOtp
                  }
                  className="mt-1 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-blue-600 hover:text-violet-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RefreshCw
                    size={16}
                    className={
                      isResendingOtp
                        ? "animate-spin"
                        : ""
                    }
                  />

                  {isResendingOtp
                    ? "Sending OTP..."
                    : "Resend OTP"}
                </button>
              </div>

              {/* Back to Registration */}

              <button
                type="button"
                disabled={
                  isVerifyingOtp ||
                  isResendingOtp
                }
                onClick={() => {
                  setShowOtpForm(false);
                  setOtp("");
                }}
                className="flex min-h-11 w-full items-center justify-center gap-2 text-sm font-semibold text-slate-500 hover:text-blue-600 disabled:opacity-50"
              >
                <ArrowLeft size={17} />

                Back to registration
              </button>
            </form>
          )}

          {/* ================= PAYMENT SCREEN ================= */}

          {isPaymentPending &&
            !isPaymentCompleted && (
              <div className="space-y-6 text-center">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-blue-50 text-blue-600">
                  <ShieldCheck size={40} />
                </div>

                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-700">
                    <CheckCircle2 size={15} />

                    Email verified
                  </span>

                  <h3 className="mt-4 text-xl font-extrabold text-slate-900 sm:text-2xl">
                    Complete Your
                    Registration
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-slate-500">
                    Your email has been
                    verified. Complete the
                    one-time registration
                    verification payment to
                    activate your account.
                  </p>
                </div>

                {/* Payment Amount */}

                <div className="rounded-2xl border border-blue-100 bg-linear-to-br from-blue-50 to-violet-50 p-5 sm:p-7">
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm">
                    <CreditCard size={21} />
                  </div>

                  <p className="mt-3 text-sm font-medium text-blue-700">
                    Registration Verification
                    Charge
                  </p>

                  <p className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900">
                    ₹10
                  </p>

                  <p className="mt-2 text-xs text-slate-500">
                    One-time payment
                  </p>
                </div>

                {/* Payment Button */}

                <button
                  type="button"
                  onClick={() =>
                    handleRegistrationPayment(
                      pendingRegistrationId
                    )
                  }
                  disabled={
                    paymentBusy ||
                    !pendingRegistrationId
                  }
                  className={buttonClass}
                >
                  {paymentBusy ? (
                    <>
                      <LoadingSpinner />

                      {isVerifyingPayment
                        ? "Verifying payment..."
                        : "Processing..."}
                    </>
                  ) : (
                    <>
                      Pay ₹10 & Complete
                      Registration

                      <ArrowRight
                        size={18}
                        className="shrink-0"
                      />
                    </>
                  )}
                </button>

                <div className="flex items-center justify-center gap-2 text-xs leading-5 text-slate-400">
                  <LockKeyhole
                    size={14}
                    className="shrink-0"
                  />

                  Secure payment powered by
                  Razorpay.
                </div>
              </div>
            )}

          {/* ================= SUCCESS SCREEN ================= */}

          {isEmailVerified && (
            <div className="space-y-6 text-center">
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border-8 border-green-50 bg-green-100 text-green-600">
                <CheckCircle2 size={44} />
              </div>

              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-700">
                  <ShieldCheck size={14} />

                  Registration complete
                </span>

                <h3 className="mt-4 text-xl font-extrabold text-slate-900 sm:text-2xl">
                  Registration completed
                  successfully!
                </h3>

                <p className="mt-3 break-words text-sm leading-7 text-slate-500">
                  Your email address{" "}

                  <span className="break-all font-semibold text-slate-700">
                    {formData.email}
                  </span>

                  {" "}has been verified.

                  {registrationPaymentRequired
                    ? " Your registration and ₹10 verification payment have been completed successfully."
                    : " Your account is ready to use."}
                </p>
              </div>

              <div className="space-y-3 rounded-2xl border border-green-100 bg-green-50/50 p-4 text-left">
                <div className="flex items-center gap-2 text-sm font-medium text-green-700">
                  <CheckCircle2
                    size={17}
                    className="shrink-0"
                  />

                  Account created
                </div>

                <div className="flex items-center gap-2 text-sm font-medium text-green-700">
                  <CheckCircle2
                    size={17}
                    className="shrink-0"
                  />

                  Email verified
                </div>

                {registrationPaymentRequired && (
                  <div className="flex items-center gap-2 text-sm font-medium text-green-700">
                    <CheckCircle2
                      size={17}
                      className="shrink-0"
                    />

                    Registration payment
                    completed
                  </div>
                )}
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

          {/* ================= MOBILE FOOTER ================= */}

          <div className="mt-8 border-t border-slate-100 pb-[env(safe-area-inset-bottom)] pt-5 text-center lg:hidden">
            <p className="text-[11px] leading-5 text-slate-400">
              For adults aged 18+ only.
              Non-sexual companionship.
            </p>

            <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-slate-500">
              <Link
                href="/terms"
                className="hover:text-blue-600"
              >
                Terms of Service
              </Link>

              <Link
                href="/privacy"
                className="hover:text-blue-600"
              >
                Privacy Policy
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}