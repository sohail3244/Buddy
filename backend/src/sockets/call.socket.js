import { prisma } from "../config/db.js";

import * as CallService from "../services/call.service.js";

import * as NotificationService from "../services/notification.service.js";

import {
  getAuthenticatedUser,
} from "../middleware/auth.middleware.js";

import {
  initiateCallSchema,
  callIdSchema,
  callOfferSchema,
  callAnswerSchema,
  iceCandidateSchema,
} from "../validations/call.validation.js";

// ============================================
// CONSTANTS
// ============================================

const userRoom = (userId) => `user:${userId}`;

const {
  RING_TIMEOUT,
  CONNECTION_TIMEOUT,
  ACTIVE_CALL_STATUSES,
} = CallService;

const DISCONNECT_GRACE_PERIOD = 30000;

// ============================================
// CALL TRACKING
// ============================================

const disconnectedCalls = new Map();

// Track incoming push notification requests

const pendingIncomingPushes = new Map();

// Prevent duplicate notification cleanup

const clearedCallNotifications = new Set();

// ============================================
// CHECK USER ONLINE
// ============================================

const isUserOnline = (io, userId) => {
  return Boolean(
    io.sockets.adapter.rooms.get(
      userRoom(userId)
    )?.size
  );
};

// ============================================
// CLEAR CALL PUSH NOTIFICATION
// ============================================

const clearCallPushNotification = async (call) => {
  if (!call?.id || call.status === "RINGING") {
    return;
  }

  // Prevent duplicate cleanup requests

  if (clearedCallNotifications.has(call.id)) {
    return;
  }

  clearedCallNotifications.add(call.id);

  // Automatically remove tracking after 2 minutes

  const cleanupTimer = setTimeout(() => {
    clearedCallNotifications.delete(call.id);
  }, 120000);

  cleanupTimer.unref?.();

  try {
    // Wait for pending incoming push request
    // before sending notification cleanup.

    const pendingPush =
      pendingIncomingPushes.get(call.id);

    if (pendingPush) {
      await pendingPush;
    }

    const result =
      await NotificationService.sendCallEndedNotification(
        call
      );

    console.log("Call notification cleanup:", {
      callId: call.id,
      status: call.status,
      result,
    });
  } catch (error) {
    clearedCallNotifications.delete(call.id);

    console.error(
      "Call Notification Cleanup Error:",
      error.message
    );
  }
};

// ============================================
// EMIT CALL UPDATE
// ============================================

const emitCallUpdate = (io, call) => {
  if (!call) return;

  // Send real-time update to both participants

  io.to(userRoom(call.callerId))
    .to(userRoom(call.receiverId))
    .emit("call:updated", call);

  // Clear ringing notification whenever
  // call status changes from RINGING.

  if (call.status !== "RINGING") {
    void clearCallPushNotification(call);
  }

  // Remove disconnect tracking when
  // the call is no longer active.

  if (
    !ACTIVE_CALL_STATUSES.includes(call.status)
  ) {
    disconnectedCalls.delete(call.id);
  }
};

// ============================================
// SEND INCOMING PUSH NOTIFICATION
// ============================================

const sendIncomingPush = async (call) => {
  try {
    const currentCall =
      await CallService.checkActiveCall(
        call.id,
        call.callerId
      );

    // Do not send notification if call
    // has already been accepted or ended.

    if (currentCall.status !== "RINGING") {
      return;
    }

    // Do not send expired call notifications.

    if (
      Date.now() -
        currentCall.ringingAt.getTime() >=
      RING_TIMEOUT
    ) {
      return;
    }

    const result =
      await NotificationService.sendIncomingCallNotification(
        currentCall
      );

    console.log("Incoming call push result:", {
      callId: call.id,
      total: result.total,
      sent: result.sent,
      failed: result.failed,
    });
  } catch (error) {
    console.error(
      "Incoming Call Push Error:",
      error.message
    );
  }
};

// ============================================
// REGISTER CALL SOCKET EVENTS
// ============================================

export const registerCallSocket = (io, socket) => {
  const userId = socket.data.user.id;

  // Join authenticated user's private room

  socket.join(userRoom(userId));

  // ==========================================
  // SOCKET EVENT VALIDATION
  // ==========================================

  const handleEvent = (event, schema, handler) => {
    socket.on(event, async (payload, callback) => {
      const reply =
        typeof callback === "function"
          ? callback
          : () => {};

      try {
        // Revalidate authenticated user

        const user = await getAuthenticatedUser(
          socket.data.accessToken
        );

        if (
          user.role !== "CUSTOMER" ||
          user.id !== userId
        ) {
          throw new Error(
            "Calling access denied"
          );
        }

        // Validate event payload

        const result = schema.safeParse(payload);

        if (!result.success) {
          return reply({
            success: false,

            message:
              result.error.issues[0]?.message ||
              "Invalid request",
          });
        }

        // Execute event handler

        const data = await handler(result.data);

        reply({
          success: true,
          data,
        });
      } catch (error) {
        console.error(
          `Socket Event Error [${event}]:`,
          error.message
        );

        reply({
          success: false,

          message: error.statusCode
            ? error.message
            : error.code === "P2034"
              ? "Caller or receiver is busy. Please retry."
              : "Call request failed or access denied",
        });
      }
    });
  };

  // ==========================================
  // INITIATE CALL
  // ==========================================

  handleEvent(
    "call:initiate",
    initiateCallSchema,
    async (data) => {
      const call =
        await CallService.initiateCall(
          userId,
          data
        );

      // Check receiver's socket status

      const receiverOnline = isUserOnline(
        io,
        call.receiverId
      );

      console.log("Call initiated:", {
        callId: call.id,
        receiverOnline,
        type: call.type,
      });

      // ======================================
      // SEND REAL-TIME INCOMING CALL
      // ======================================

      io.to(userRoom(call.receiverId)).emit(
        "call:incoming",
        call
      );

      // Update both participants

      emitCallUpdate(io, call);

      // ======================================
      // SEND BACKGROUND PUSH NOTIFICATION
      // ======================================

      // Send push even when socket is online.
      // Browser may be minimized or backgrounded.

      const incomingPushPromise =
        sendIncomingPush(call);

      // Track pending incoming push request

      pendingIncomingPushes.set(
        call.id,
        incomingPushPromise
      );

      // Remove tracking after completion

      void incomingPushPromise.finally(() => {
        pendingIncomingPushes.delete(call.id);
      });

      // Do not immediately mark offline
      // receiver as missed.
      // Wait for ringing timeout.

      return call;
    }
  );

  // ==========================================
  // ACCEPT CALL
  // ==========================================

  handleEvent(
    "call:accept",
    callIdSchema,
    async ({ callId }) => {
      const currentCall =
        await CallService.checkActiveCall(
          callId,
          userId
        );

      // Only receiver can accept the call

      if (currentCall.receiverId !== userId) {
        throw Object.assign(
          new Error(
            "Only receiver can accept this call"
          ),
          {
            statusCode: 403,
          }
        );
      }

      // Caller must be connected

      if (
        !isUserOnline(
          io,
          currentCall.callerId
        )
      ) {
        throw Object.assign(
          new Error(
            "Caller is temporarily disconnected"
          ),
          {
            statusCode: 409,
          }
        );
      }

      // Accept call

      const call =
        await CallService.acceptCall(
          callId,
          userId
        );

      // Clear disconnect tracking

      disconnectedCalls.delete(call.id);

      // Send update and clear ringing notification

      emitCallUpdate(io, call);

      return call;
    }
  );

  // ==========================================
  // REJECT CALL
  // ==========================================

  handleEvent(
    "call:reject",
    callIdSchema,
    async ({ callId }) => {
      const call =
        await CallService.rejectCall(
          callId,
          userId
        );

      // Send update and clear notification

      emitCallUpdate(io, call);

      return call;
    }
  );

  // ==========================================
  // WEBRTC SIGNALING
  // ==========================================

  const relaySignal = async (
    callId,
    event,
    payload,
    requiredRole = null
  ) => {
    // Validate call and booking permission

    const call =
      await CallService.checkActiveCall(
        callId,
        userId
      );

    // Signaling is allowed only after acceptance

    if (
      !["ACCEPTED", "ONGOING"].includes(
        call.status
      )
    ) {
      throw Object.assign(
        new Error(
          "Call must be accepted first"
        ),
        {
          statusCode: 403,
        }
      );
    }

    // Only caller can send WebRTC offer

    if (
      requiredRole === "caller" &&
      call.callerId !== userId
    ) {
      throw Object.assign(
        new Error(
          "Only caller can send offer"
        ),
        {
          statusCode: 403,
        }
      );
    }

    // Only receiver can send WebRTC answer

    if (
      requiredRole === "receiver" &&
      call.receiverId !== userId
    ) {
      throw Object.assign(
        new Error(
          "Only receiver can send answer"
        ),
        {
          statusCode: 403,
        }
      );
    }

    // Determine other participant

    const otherUserId =
      call.callerId === userId
        ? call.receiverId
        : call.callerId;

    // Other participant must be connected

    if (!isUserOnline(io, otherUserId)) {
      throw Object.assign(
        new Error(
          "Other participant is disconnected"
        ),
        {
          statusCode: 409,
        }
      );
    }

    // Relay signaling data

    io.to(userRoom(otherUserId)).emit(
      event,
      {
        callId,
        fromUserId: userId,
        ...payload,
      }
    );

    return {
      callId,
    };
  };

  // ==========================================
  // WEBRTC OFFER
  // ==========================================

  handleEvent(
    "call:offer",
    callOfferSchema,
    async ({ callId, offer }) => {
      return relaySignal(
        callId,
        "call:offer",
        {
          offer,
        },
        "caller"
      );
    }
  );

  // ==========================================
  // WEBRTC ANSWER
  // ==========================================

  handleEvent(
    "call:answer",
    callAnswerSchema,
    async ({ callId, answer }) => {
      return relaySignal(
        callId,
        "call:answer",
        {
          answer,
        },
        "receiver"
      );
    }
  );

  // ==========================================
  // ICE CANDIDATE
  // ==========================================

  handleEvent(
    "call:ice-candidate",
    iceCandidateSchema,
    async ({ callId, candidate }) => {
      return relaySignal(
        callId,
        "call:ice-candidate",
        {
          candidate,
        }
      );
    }
  );

  // ==========================================
  // CALL CONNECTED
  // ==========================================

  handleEvent(
    "call:connected",
    callIdSchema,
    async ({ callId }) => {
      const call =
        await CallService.connectCall(
          callId,
          userId
        );

      // Remove disconnect tracking

      disconnectedCalls.delete(call.id);

      // Update both participants

      emitCallUpdate(io, call);

      return call;
    }
  );

  // ==========================================
  // END CALL
  // ==========================================

  handleEvent(
    "call:end",
    callIdSchema,
    async ({ callId }) => {
      const call =
        await CallService.endCall(
          callId,
          userId
        );

      // Update both participants and
      // clear incoming call notification

      emitCallUpdate(io, call);

      return call;
    }
  );

  // ==========================================
  // RESTORE PENDING CALL ON SOCKET CONNECTION
  // ==========================================

  const restorePendingCall = async () => {
    try {
      // Revalidate authenticated user

      const user =
        await getAuthenticatedUser(
          socket.data.accessToken
        );

      if (
        user.role !== "CUSTOMER" ||
        user.id !== userId
      ) {
        socket.disconnect(true);

        return;
      }

      // ======================================
      // RESTORE INCOMING CALL
      // ======================================

      const pendingCall =
        await CallService.getPendingIncomingCall(
          userId
        );

      if (
        pendingCall &&
        socket.connected
      ) {
        socket.emit(
          "call:incoming",
          pendingCall
        );
      }

      // ======================================
      // RESTORE ACTIVE CALL
      // ======================================

      const activeCall =
        await CallService.getCurrentActiveCall(
          userId
        );

      if (
        activeCall &&
        socket.connected
      ) {
        socket.emit(
          "call:updated",
          activeCall
        );
      }
    } catch (error) {
      console.error(
        "Restore Pending Call Error:",
        error.message
      );
    }
  };

  // Restore pending call whenever
  // authenticated socket connects.

  void restorePendingCall();
};

// ============================================
// CALL TIMEOUT AND PERMISSION MONITOR
// ============================================

export const startCallMonitor = (io) => {
  let running = false;

  const timer = setInterval(async () => {
    // Prevent overlapping monitor execution

    if (running) return;

    running = true;

    try {
      // ======================================
      // DISCONNECT EXPIRED SOCKET SESSIONS
      // ======================================

      for (
        const socket of
        io.sockets.sockets.values()
      ) {
        if (
          socket.data.expiresAt &&
          Date.now() >=
            socket.data.expiresAt
        ) {
          socket.disconnect(true);
        }
      }

      // ======================================
      // GET ALL ACTIVE CALLS
      // ======================================

      const calls =
        await prisma.call.findMany({
          where: {
            status: {
              in: ACTIVE_CALL_STATUSES,
            },
          },
        });

      const activeIds = new Set(
        calls.map((call) => call.id)
      );

      // ======================================
      // REMOVE OLD DISCONNECT RECORDS
      // ======================================

      for (
        const callId of
        disconnectedCalls.keys()
      ) {
        if (!activeIds.has(callId)) {
          disconnectedCalls.delete(callId);
        }
      }

      // ======================================
      // PROCESS ACTIVE CALLS
      // ======================================

      for (const call of calls) {
        try {
          let updatedCall = null;

          // ==================================
          // RECHECK BOOKING PERMISSION
          // ==================================

          try {
            await CallService.checkActiveCall(
              call.id,
              call.callerId
            );
          } catch (error) {
            if (
              [403, 404].includes(
                error.statusCode
              )
            ) {
              updatedCall =
                await CallService.terminateCall(
                  call.id,
                  "FAILED",
                  "Booking permission revoked"
                );

              // Notify participants and
              // clear push notification

              emitCallUpdate(
                io,
                updatedCall
              );
            }

            continue;
          }

          // ==================================
          // RINGING TIMEOUT
          // ==================================

          if (call.status === "RINGING") {
            if (
              Date.now() -
                call.ringingAt.getTime() >=
              RING_TIMEOUT
            ) {
              updatedCall =
                await CallService.terminateCall(
                  call.id,
                  "MISSED",
                  "Call not answered",
                  "RINGING"
                );

              // Notify both participants

              emitCallUpdate(
                io,
                updatedCall
              );
            }

            // Receiver may be offline while
            // waiting for push notification.

            continue;
          }

          // ==================================
          // CONNECTION TIMEOUT
          // ==================================

          if (
            call.status === "ACCEPTED" &&
            call.acceptedAt &&
            Date.now() -
              call.acceptedAt.getTime() >=
              CONNECTION_TIMEOUT
          ) {
            updatedCall =
              await CallService.terminateCall(
                call.id,
                "FAILED",
                "Connection timeout",
                "ACCEPTED"
              );

            emitCallUpdate(
              io,
              updatedCall
            );

            continue;
          }

          // ==================================
          // CHECK PARTICIPANT CONNECTION
          // ==================================

          const callerOnline =
            isUserOnline(
              io,
              call.callerId
            );

          const receiverOnline =
            isUserOnline(
              io,
              call.receiverId
            );

          // ==================================
          // PARTICIPANT DISCONNECTED
          // ==================================

          if (
            !callerOnline ||
            !receiverOnline
          ) {
            const disconnectedAt =
              disconnectedCalls.get(
                call.id
              );

            // Start disconnect grace period

            if (!disconnectedAt) {
              disconnectedCalls.set(
                call.id,
                Date.now()
              );

              continue;
            }

            // Terminate call if participant
            // does not reconnect in time.

            if (
              Date.now() -
                disconnectedAt >=
              DISCONNECT_GRACE_PERIOD
            ) {
              updatedCall =
                await CallService.terminateCall(
                  call.id,
                  "FAILED",
                  "Participant disconnected",
                  call.status
                );

              emitCallUpdate(
                io,
                updatedCall
              );
            }
          } else {
            // Both participants are online

            disconnectedCalls.delete(
              call.id
            );
          }
        } catch (error) {
          console.error(
            "Call Monitor Error:",
            error.message
          );
        }
      }
    } catch (error) {
      console.error(
        "Call Monitor Error:",
        error.message
      );
    } finally {
      running = false;
    }
  }, 5000);

  // Allow Node.js process to exit normally

  timer.unref?.();

  // ==========================================
  // STOP CALL MONITOR
  // ==========================================

  return () => {
    clearInterval(timer);

    disconnectedCalls.clear();

    pendingIncomingPushes.clear();

    clearedCallNotifications.clear();
  };
};