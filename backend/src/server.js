import "dotenv/config";

import http from "http";
import { Server } from "socket.io";

import app from "./app.js";

import {
  socketAuthMiddleware,
} from "./middleware/socketAuth.middleware.js";

import {
  registerCallSocket,
  startCallMonitor,
} from "./sockets/call.socket.js";

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

const allowedOrigins = (
  process.env.FRONTEND_URL ||
  "https://51b0lc44-3000.inc1.devtunnels.ms"
)
  .split(",")
  .map((origin) => origin.trim());

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    credentials: true,
  },

  allowRequest: (req, callback) => {
    const origin = req.headers.origin;

    callback(
      null,
      Boolean(
        origin && allowedOrigins.includes(origin)
      )
    );
  },

  maxHttpBufferSize: 256 * 1024,
});

// Attach Socket.IO to Express
app.set("io", io);

// Socket authentication
io.use(socketAuthMiddleware);

// Socket connection
io.on("connection", (socket) => {
  console.log(
    `Socket connected: ${socket.id}`
  );

  console.log(
    `Authenticated user: ${socket.data.user.id}`
  );

  registerCallSocket(io, socket);

  socket.on("disconnect", () => {
    console.log(
      `Socket disconnected: ${socket.id}`
    );
  });
});

// Start call monitor
const stopCallMonitor = startCallMonitor(io);

server.on("close", stopCallMonitor);

server.listen(PORT, () => {
  console.log(
    `Server running on port ${PORT}`
  );
});