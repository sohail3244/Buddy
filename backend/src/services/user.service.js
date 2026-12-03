
import bcrypt from "bcryptjs";
import { prisma } from "../config/db.js";

import { compareOtp } from "../utils/generateOtp.js";

import {
  createRegistrationOtp,
  sendRegistrationOtp,
} from "./otp.service.js";

const OTP_MAX_ATTEMPTS = 5;
const OTP_RESEND_COOLDOWN_SECONDS = 60;

const publicUserSelect = {
  id: true,
  name: true,
  firstName: true,
  lastName: true,
  email: true,
  phone: true,
  mobileNumber: true,
  role: true,
  status: true,
  emailVerified: true,
  dateOfBirth: true,
  gender: true,
  latitude: true,
  longitude: true,
  state: true,
  city: true,

  // Customer media
  profilePhoto: true,
  galleryPhotos: true,
  verificationStatus: true,

  createdAt: true,
  updatedAt: true,
};

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const normalizePendingData = (data) => ({
  firstName: data.firstName,
  lastName: data.lastName,
  email: data.email,
  mobileNumber: data.mobileNumber,
  passwordHash: data.passwordHash,
  dateOfBirth: new Date(`${data.dateOfBirth}T00:00:00.000Z`),
  gender: data.gender,
  latitude: data.latitude,
  longitude: data.longitude,
  state: data.state,
  city: data.city,

  // Customer media
  profilePhoto: data.profilePhoto ?? null,
  galleryPhotos: data.galleryPhotos ?? [],
  verificationSelfieKey: data.verificationSelfieKey ?? null,
});

const checkExistingCustomer = async (email, mobileNumber) => {
  const existingUser = await prisma.user.findFirst({
    where: {
      OR: [
        { email },
        { phone: mobileNumber },
        { mobileNumber },
      ],
    },
    select: {
      id: true,
      email: true,
      phone: true,
      mobileNumber: true,
    },
  });

  if (existingUser) {
    if (existingUser.email === email) {
      throw createError("Email is already registered", 409);
    }

    throw createError("Mobile number is already registered", 409);
  }
};

const getPendingRegistration = async (email) => {
  const pending = await prisma.pendingCustomerRegistration.findUnique({
    where: { email },
  });

  if (!pending) {
    throw createError(
      "Registration not found. Please register again",
      404
    );
  }

  return pending;
};

// Step 1: Register customer and send OTP
export const registerCustomer = async (data) => {
  const {
    email,
    mobileNumber,
    password,
    firstName,
    lastName,
  } = data;

  await checkExistingCustomer(email, mobileNumber);

  const existingPending = await prisma.pendingCustomerRegistration.findFirst({
    where: {
      OR: [
        { email },
        { mobileNumber },
      ],
    },
  });

  if (
    existingPending &&
    (existingPending.email !== email ||
      existingPending.mobileNumber !== mobileNumber)
  ) {
    throw createError(
      "Email or mobile number is already used in another pending registration",
      409
    );
  }

  if (existingPending && existingPending.expiresAt > new Date()) {
    const elapsedSeconds =
      (Date.now() - existingPending.lastOtpSentAt.getTime()) / 1000;

    if (elapsedSeconds < OTP_RESEND_COOLDOWN_SECONDS) {
      throw createError(
        `Please wait ${Math.ceil(
          OTP_RESEND_COOLDOWN_SECONDS - elapsedSeconds
        )} seconds before requesting another OTP`,
        429
      );
    }
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const otpData = createRegistrationOtp();

  const pendingData = {
    ...normalizePendingData({
      ...data,
      passwordHash,
    }),
    otpHash: otpData.otpHash,
    expiresAt: otpData.expiresAt,
    attempts: 0,
    lastOtpSentAt: new Date(),
  };

  if (existingPending) {
    await prisma.pendingCustomerRegistration.update({
      where: { id: existingPending.id },
      data: pendingData,
    });
  } else {
    await prisma.pendingCustomerRegistration.create({
      data: pendingData,
    });
  }

  try {
    await sendRegistrationOtp({
      email,
      otp: otpData.otp,
      firstName,
    });
  } catch (error) {
    console.error("Registration Email Error:", error);

    await prisma.pendingCustomerRegistration.deleteMany({
      where: {
        email,
        otpHash: otpData.otpHash,
      },
    });

    throw createError(
      "Unable to send verification email. Please check SMTP configuration",
      502
    );
  }

  return {
    email,
    expiresInMinutes: 5,
  };
};

// Step 2: Verify OTP and create actual customer
export const verifyRegistrationOtp = async ({ email, otp }) => {
  const pending = await getPendingRegistration(email);

  if (pending.expiresAt <= new Date()) {
    await prisma.pendingCustomerRegistration.delete({
      where: { id: pending.id },
    });

    throw createError(
      "OTP has expired. Please register again",
      400
    );
  }

  if (pending.attempts >= OTP_MAX_ATTEMPTS) {
    throw createError(
      "Maximum OTP verification attempts reached. Please request a new OTP",
      429
    );
  }

  const isValidOtp = compareOtp(otp, pending.otpHash);

  if (!isValidOtp) {
    const updated = await prisma.pendingCustomerRegistration.update({
      where: { id: pending.id },
      data: {
        attempts: { increment: 1 },
      },
      select: {
        attempts: true,
      },
    });

    if (updated.attempts >= OTP_MAX_ATTEMPTS) {
      throw createError(
        "Maximum OTP verification attempts reached. Please request a new OTP",
        429
      );
    }

    throw createError(
      `Invalid OTP. ${
        OTP_MAX_ATTEMPTS - updated.attempts
      } attempts remaining`,
      400
    );
  }

  await checkExistingCustomer(pending.email, pending.mobileNumber);

  const customer = await prisma.$transaction(async (tx) => {
    const createdUser = await tx.user.create({
      data: {
        name: `${pending.firstName} ${pending.lastName}`,
        firstName: pending.firstName,
        lastName: pending.lastName,
        email: pending.email,
        phone: pending.mobileNumber,
        mobileNumber: pending.mobileNumber,
        passwordHash: pending.passwordHash,
        role: "CUSTOMER",
        status: "ACTIVE",
        emailVerified: true,
        dateOfBirth: pending.dateOfBirth,
        gender: pending.gender,
        latitude: pending.latitude,
        longitude: pending.longitude,
        state: pending.state,
        city: pending.city,

        // Customer media
        profilePhoto: pending.profilePhoto,
        galleryPhotos: pending.galleryPhotos,
        verificationSelfieKey: pending.verificationSelfieKey,
        verificationStatus: "PENDING",
      },
      select: publicUserSelect,
    });

    await tx.pendingCustomerRegistration.delete({
      where: { id: pending.id },
    });

    return createdUser;
  });

  return customer;
};

// Step 3: Resend OTP
export const resendRegistrationOtp = async ({ email }) => {
  const pending = await getPendingRegistration(email);

  if (pending.expiresAt <= new Date()) {
    throw createError(
      "Registration has expired. Please register again",
      400
    );
  }

  const elapsedSeconds =
    (Date.now() - pending.lastOtpSentAt.getTime()) / 1000;

  if (elapsedSeconds < OTP_RESEND_COOLDOWN_SECONDS) {
    throw createError(
      `Please wait ${Math.ceil(
        OTP_RESEND_COOLDOWN_SECONDS - elapsedSeconds
      )} seconds before requesting another OTP`,
      429
    );
  }

  const otpData = createRegistrationOtp();

  await prisma.pendingCustomerRegistration.update({
    where: { id: pending.id },
    data: {
      otpHash: otpData.otpHash,
      expiresAt: otpData.expiresAt,
      attempts: 0,
      lastOtpSentAt: new Date(),
    },
  });

  try {
    await sendRegistrationOtp({
      email,
      otp: otpData.otp,
      firstName: pending.firstName,
    });
  } catch (error) {
    console.error("Resend OTP Email Error:", error);

    throw createError(
      "Unable to send OTP. Please try again",
      502
    );
  }

  return {
    email,
    expiresInMinutes: 5,
  };
};

// Step 4: Get logged-in customer's profile
export const getMyProfile = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: publicUserSelect,
  });

  if (!user) {
    throw createError("Customer not found", 404);
  }

  return user;
};

// Step 5: Update logged-in customer's profile
export const updateMyProfile = async (userId, data) => {
  const existingUser = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!existingUser) {
    throw createError("Customer not found", 404);
  }

  if (data.mobileNumber) {
    const duplicateMobile = await prisma.user.findFirst({
      where: {
        id: { not: userId },
        OR: [
          { phone: data.mobileNumber },
          { mobileNumber: data.mobileNumber },
        ],
      },
      select: {
        id: true,
      },
    });

    if (duplicateMobile) {
      throw createError(
        "Mobile number is already registered",
        409
      );
    }
  }

  const firstName = data.firstName ?? existingUser.firstName;
  const lastName = data.lastName ?? existingUser.lastName;

  const updateData = {
    ...data,
    name: `${firstName} ${lastName}`,
  };

  if (data.dateOfBirth) {
    updateData.dateOfBirth = new Date(
      `${data.dateOfBirth}T00:00:00.000Z`
    );
  }

  if (data.mobileNumber) {
    updateData.phone = data.mobileNumber;
  }

  // Prevent clients from changing verification fields directly
  delete updateData.verificationStatus;
  delete updateData.verificationSelfieKey;

  return prisma.user.update({
    where: { id: userId },
    data: updateData,
    select: publicUserSelect,
  });
};
