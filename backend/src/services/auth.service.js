
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../config/db.js";

const generateAccessToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }

  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "1d",
      issuer: "rental-companion-api",
    }
  );
};



const login = async ({ email, password }) => {
  if (!email || !password) {
    const error = new Error("Email and password are required");
    error.statusCode = 400;
    throw error;
  }

  const user = await prisma.user.findUnique({
    where: {
      email: email.trim().toLowerCase(),
    },
  });

  if (!user) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  const isPasswordValid = await bcrypt.compare(
    password,
    user.passwordHash
  );

  if (!isPasswordValid) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  if (!["SUPER_ADMIN", "CUSTOMER"].includes(user.role)) {
    const error = new Error("You are not authorized to log in");
    error.statusCode = 403;
    throw error;
  }

  // Check account status.
  if (user.status !== "ACTIVE") {
    const error = new Error(
      user.status === "BLOCKED"
        ? "Your account has been blocked."
        : "Your account is inactive."
    );
    error.statusCode = 403;
    throw error;
  }

  // Check identity verification status for CUSTOMER users.
  if (user.role === "CUSTOMER") {
    if (user.verificationStatus !== "APPROVED") {
      let message = "Your identity verification is not approved.";

      if (user.verificationStatus === "PENDING") {
        message = "Your identity verification is pending admin approval.";
      } else if (user.verificationStatus === "REJECTED") {
        message = `Your identity verification has been rejected. Reason: ${
          user.rejectionReason || "No reason provided."
        }`;
      }

      const error = new Error(message);
      error.statusCode = 403;
      throw error;
    }
  }

  // Generate token after all validations pass.
  const token = generateAccessToken(user);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      lastLoginAt: new Date(),
    },
  });

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      status: user.status,
      verificationStatus: user.verificationStatus,
      gender: user.gender,
      state: user.state,
      city: user.city,
      profilePhoto: user.profilePhoto,
      galleryPhotos: user.galleryPhotos,
    },
  };
};



const getMe = async (userId) => {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      status: true,
      gender: true,
      state: true,
      city: true,
      profilePhoto: true,
      galleryPhotos: true,
      emailVerified: true,
      phoneVerified: true,
      lastLoginAt: true,
      createdAt: true,
      updatedAt: true,

      companionProfile: {
        select: {
          id: true,
          bio: true,
          languages: true,
          interests: true,
          activities: true,
          hourlyRate: true,
          status: true,
          rejectionReason: true,
          submittedAt: true,
          reviewedAt: true,
        },
      },
    },
  });

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  if (user.status !== "ACTIVE") {
    const error = new Error("Your account is not active");
    error.statusCode = 403;
    throw error;
  }

  return user;
};

const AuthService = {
  login,
  getMe,
};

export default AuthService;
