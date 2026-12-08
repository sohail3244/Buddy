import jwt from "jsonwebtoken";

import {
  getAuthenticatedUser,
} from "./auth.middleware.js";

const getCookie = (cookieHeader, name) => {
  if (!cookieHeader) return null;

  const cookies = cookieHeader.split(";");

  for (const cookie of cookies) {
    const separator = cookie.indexOf("=");

    if (separator === -1) continue;

    const key = cookie.slice(0, separator).trim();

    if (key === name) {
      return decodeURIComponent(
        cookie.slice(separator + 1).trim()
      );
    }
  }

  return null;
};

export const socketAuthMiddleware = async (socket, next) => {
  try {
    const token = getCookie(
      socket.handshake.headers.cookie,
      "accessToken"
    );

    if (!token) {
      return next(
        new Error("Authentication required")
      );
    }

    const user = await getAuthenticatedUser(token);

    if (user.role !== "CUSTOMER") {
      return next(
        new Error("Calling access denied")
      );
    }

    const decoded = jwt.decode(token);

    socket.data.user = {
      id: user.id,
      name: user.name,
      role: user.role,
    };

    socket.data.accessToken = token;
    socket.data.expiresAt = decoded?.exp
      ? decoded.exp * 1000
      : null;

    next();
  } catch (error) {
    console.error("Socket Auth Error:", error.message);

    next(
      new Error("Invalid or expired authentication token")
    );
  }
};