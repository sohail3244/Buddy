
import jwt from "jsonwebtoken";
import { prisma } from "../config/db.js";

export const getAuthenticatedUser = async (token) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing");
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET, {
    issuer: "rental-companion-api",
  });

  if (!decoded.sub) {
    throw new Error("Invalid authentication token");
  }

  const user = await prisma.user.findUnique({
    where: {
      id: decoded.sub,
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      status: true,
    },
  });

  if (!user || user.status !== "ACTIVE") {
    throw new Error("User is not active");
  }

  if (!["SUPER_ADMIN", "CUSTOMER"].includes(user.role)) {
    throw new Error("User is not authorized");
  }

  return user;
};

// Required authentication middleware
const authMiddleware = async (req, res, next) => {
  try {
    const token = req.cookies?.accessToken;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is required",
      });
    }

    req.user = await getAuthenticatedUser(token);

    next();
  } catch (error) {
    console.error("Auth Middleware Error:", error.message);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

// Optional authentication middleware
export const optionalAuthMiddleware = async (req, res, next) => {
  try {
    const token = req.cookies?.accessToken;

    if (token) {
      req.user = await getAuthenticatedUser(token);
    }

    next();
  } catch (error) {
    // Public routes remain accessible even if authentication fails.
    req.user = null;
    next();
  }
};

export default authMiddleware;
