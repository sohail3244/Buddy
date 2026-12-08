"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { apiClient } from "@/lib/apiClient";

// ============================================
// QUERY KEYS
// ============================================

export const CALL_QUERY_KEYS = {
  all: ["calls"],

  contacts: ["calls", "contacts"],

  histories: ["calls", "history"],

  history: (params) => ["calls", "history", params],
};

// ============================================
// HELPER
// ============================================

const buildQueryString = (params = {}) => {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (
      value !== undefined &&
      value !== null &&
      value !== ""
    ) {
      searchParams.append(key, String(value));
    }
  });

  return searchParams.toString();
};

// ============================================
// REST API FUNCTIONS
// ============================================

// Get Allowed Calling Contacts
const getCallingContacts = async () => {
  const { data } = await apiClient.get("/calls/contacts");

  return data;
};

// Get Call History
const getCallHistory = async (params = {}) => {
  const queryString = buildQueryString(params);

  const { data } = await apiClient.get(
    `/calls/history${queryString ? `?${queryString}` : ""}`
  );

  return data;
};

// ============================================
// SOCKET HELPER
// ============================================

const emitSocketEvent = (socket, event, payload) => {
  return new Promise((resolve, reject) => {
    if (!socket || !socket.connected) {
      return reject(
        new Error("Socket is not connected")
      );
    }

    socket.timeout(10000).emit(
      event,
      payload,
      (error, response) => {
        if (error) {
          return reject(
            new Error("Call request timed out")
          );
        }

        if (!response?.success) {
          return reject(
            new Error(
              response?.message || "Call request failed"
            )
          );
        }

        resolve(response.data);
      }
    );
  });
};

// ============================================
// SOCKET API FUNCTIONS
// ============================================

// Initiate Call
const initiateCall = async (socket, payload) => {
  return emitSocketEvent(
    socket,
    "call:initiate",
    payload
  );
};

// Accept Call
const acceptCall = async (socket, callId) => {
  return emitSocketEvent(
    socket,
    "call:accept",
    { callId }
  );
};

// Reject Call
const rejectCall = async (socket, callId) => {
  return emitSocketEvent(
    socket,
    "call:reject",
    { callId }
  );
};

// End Call
const endCall = async (socket, callId) => {
  return emitSocketEvent(
    socket,
    "call:end",
    { callId }
  );
};

// Call Connected
const connectCall = async (socket, callId) => {
  return emitSocketEvent(
    socket,
    "call:connected",
    { callId }
  );
};

// ============================================
// CALLING CONTACTS HOOK
// ============================================

export const useCallingContacts = (options = {}) => {
  return useQuery({
    queryKey: CALL_QUERY_KEYS.contacts,

    queryFn: getCallingContacts,

    staleTime: 0,

    refetchInterval: 10000,

    refetchOnWindowFocus: true,

    ...options,
  });
};

// ============================================
// CALL HISTORY HOOK
// ============================================

export const useCallHistory = (
  params = {},
  options = {}
) => {
  return useQuery({
    queryKey: CALL_QUERY_KEYS.history(params),

    queryFn: () => getCallHistory(params),

    refetchOnWindowFocus: true,

    ...options,
  });
};

// ============================================
// INITIATE CALL HOOK
// ============================================

export const useInitiateCall = (socket) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) =>
      initiateCall(socket, payload),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: CALL_QUERY_KEYS.histories,
      });
    },
  });
};

// ============================================
// ACCEPT CALL HOOK
// ============================================

export const useAcceptCall = (socket) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (callId) =>
      acceptCall(socket, callId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: CALL_QUERY_KEYS.histories,
      });
    },
  });
};

// ============================================
// REJECT CALL HOOK
// ============================================

export const useRejectCall = (socket) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (callId) =>
      rejectCall(socket, callId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: CALL_QUERY_KEYS.histories,
      });
    },
  });
};

// ============================================
// END CALL HOOK
// ============================================

export const useEndCall = (socket) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (callId) =>
      endCall(socket, callId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: CALL_QUERY_KEYS.histories,
      });
    },
  });
};

// ============================================
// CALL CONNECTED HOOK
// ============================================

export const useConnectCall = (socket) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (callId) =>
      connectCall(socket, callId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: CALL_QUERY_KEYS.histories,
      });
    },
  });
};

// ============================================
// WEBRTC OFFER HOOK
// ============================================

export const useSendCallOffer = (socket) => {
  return useMutation({
    mutationFn: ({ callId, offer }) =>
      emitSocketEvent(socket, "call:offer", {
        callId,
        offer,
      }),
  });
};

// ============================================
// WEBRTC ANSWER HOOK
// ============================================

export const useSendCallAnswer = (socket) => {
  return useMutation({
    mutationFn: ({ callId, answer }) =>
      emitSocketEvent(socket, "call:answer", {
        callId,
        answer,
      }),
  });
};

// ============================================
// WEBRTC ICE CANDIDATE HOOK
// ============================================

export const useSendIceCandidate = (socket) => {
  return useMutation({
    mutationFn: ({ callId, candidate }) =>
      emitSocketEvent(
        socket,
        "call:ice-candidate",
        {
          callId,
          candidate,
        }
      ),
  });
};

// ============================================
// PENDING INCOMING CALL
// ============================================

export const usePendingIncomingCall = (
  options = {}
) => {
  return useQuery({
    queryKey: ["calls", "incoming"],

    queryFn: async () => {
      const { data } = await apiClient.get(
        "/calls/incoming"
      );

      return data;
    },

    staleTime: 0,

    retry: false,

    refetchOnWindowFocus: true,

    ...options,
  });
};

// ============================================
// CURRENT ACTIVE CALL
// ============================================

export const useCurrentActiveCall = (
  options = {}
) => {
  return useQuery({
    queryKey: ["calls", "active"],

    queryFn: async () => {
      const { data } = await apiClient.get(
        "/calls/active"
      );

      return data;
    },

    staleTime: 0,

    retry: false,

    refetchOnWindowFocus: true,

    ...options,
  });
};

// ============================================
// GET CALL BY ID
// ============================================

export const useCallById = (
  callId,
  options = {}
) => {
  return useQuery({
    queryKey: ["calls", "details", callId],

    queryFn: async () => {
      const { data } = await apiClient.get(
        `/calls/${callId}`
      );

      return data;
    },

    staleTime: 0,

    retry: false,

    ...options,

    enabled:
      Boolean(callId) &&
      options.enabled !== false,
  });
};