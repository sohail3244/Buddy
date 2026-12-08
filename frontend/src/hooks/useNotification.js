"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { apiClient } from "@/lib/apiClient";

// ============================================
// NOTIFICATION QUERY KEYS
// ============================================

export const NOTIFICATION_QUERY_KEYS = {
  all: ["notifications"],

  publicKey: ["notifications", "public-key"],

  status: ["notifications", "status"],
};

// ============================================
// NOTIFICATION ENDPOINTS
// ============================================

export const NOTIFICATION_ENDPOINTS = {
  publicKey: "/notifications/vapid-public-key",

  subscribe: "/notifications/subscribe",

  unsubscribe: "/notifications/unsubscribe",

  status: "/notifications/status",
};

// ============================================
// CHECK BROWSER SUPPORT
// ============================================

export const isNotificationSupported = () => {
  if (typeof window === "undefined") {
    return false;
  }

  return (
    window.isSecureContext &&
    "Notification" in window &&
    "serviceWorker" in navigator &&
    "PushManager" in window
  );
};

// ============================================
// GET NOTIFICATION PERMISSION
// ============================================

export const getNotificationPermission = () => {
  if (!isNotificationSupported()) {
    return "unsupported";
  }

  return Notification.permission;
};

// ============================================
// CONVERT VAPID PUBLIC KEY
// ============================================

const urlBase64ToUint8Array = (base64String) => {
  const padding = "=".repeat(
    (4 - (base64String.length % 4)) % 4
  );

  const base64 = (base64String + padding)
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  const rawData = window.atob(base64);

  const outputArray = new Uint8Array(
    rawData.length
  );

  for (let i = 0; i < rawData.length; i++) {
    outputArray[i] = rawData.charCodeAt(i);
  }

  return outputArray;
};

// ============================================
// REGISTER SERVICE WORKER
// ============================================

export const registerServiceWorker = async () => {
  if (!isNotificationSupported()) {
    throw new Error(
      "Push notifications are not supported on this browser"
    );
  }

  await navigator.serviceWorker.register(
    "/sw.js",
    {
      scope: "/",
    }
  );

  let timeout;

  try {
    return await Promise.race([
      navigator.serviceWorker.ready,

      new Promise((_, reject) => {
        timeout = setTimeout(() => {
          reject(
            new Error(
              "Service worker activation timed out"
            )
          );
        }, 15000);
      }),
    ]);
  } finally {
    clearTimeout(timeout);
  }
};

// ============================================
// GET VAPID PUBLIC KEY
// ============================================

export const getVapidPublicKey = async () => {
  const { data } = await apiClient.get(
    NOTIFICATION_ENDPOINTS.publicKey
  );

  const publicKey = data?.data?.publicKey;

  if (!publicKey) {
    throw new Error(
      "VAPID public key is not available"
    );
  }

  return publicKey;
};

// ============================================
// GET CURRENT PUSH SUBSCRIPTION
// ============================================

export const getCurrentPushSubscription =
  async () => {
    if (!isNotificationSupported()) {
      return null;
    }

    const registration =
      await navigator.serviceWorker.getRegistration(
        "/"
      );

    if (!registration) {
      return null;
    }

    return registration.pushManager.getSubscription();
  };

// ============================================
// SAVE SUBSCRIPTION IN BACKEND
// ============================================

const savePushSubscription = async (
  subscription
) => {
  const subscriptionData =
    subscription.toJSON();

  const payload = {
    endpoint: subscriptionData.endpoint,

    keys: {
      p256dh: subscriptionData.keys?.p256dh,

      auth: subscriptionData.keys?.auth,
    },
  };

  if (
    !payload.endpoint ||
    !payload.keys.p256dh ||
    !payload.keys.auth
  ) {
    throw new Error(
      "Invalid push subscription"
    );
  }

  const { data } = await apiClient.post(
    NOTIFICATION_ENDPOINTS.subscribe,
    payload
  );

  return data;
};

// ============================================
// ENABLE PUSH NOTIFICATIONS
// ============================================

export const enablePushNotifications =
  async () => {
    if (!isNotificationSupported()) {
      throw new Error(
        "Push notifications are not supported"
      );
    }

    if (Notification.permission === "denied") {
      throw new Error(
        "Notifications are blocked. Please enable them from browser settings."
      );
    }

    // Request permission from user

    const permission =
      Notification.permission === "granted"
        ? "granted"
        : await Notification.requestPermission();

    if (permission !== "granted") {
      throw new Error(
        "Notification permission was not granted"
      );
    }

    // Register service worker

    const registration =
      await registerServiceWorker();

    // Get VAPID public key

    const publicKey =
      await getVapidPublicKey();

    const applicationServerKey =
      urlBase64ToUint8Array(publicKey);

    // Check existing subscription

    let subscription =
      await registration.pushManager.getSubscription();

    // Check whether VAPID key has changed

    if (subscription) {
      const existingKey =
        subscription.options
          ?.applicationServerKey;

      if (existingKey) {
        const existingBytes =
          new Uint8Array(existingKey);

        const sameKey =
          existingBytes.length ===
            applicationServerKey.length &&
          existingBytes.every(
            (value, index) =>
              value ===
              applicationServerKey[index]
          );

        if (!sameKey) {
          await apiClient.post(
            NOTIFICATION_ENDPOINTS.unsubscribe,
            {
              endpoint: subscription.endpoint,
            }
          );

          await subscription.unsubscribe();

          subscription = null;
        }
      }
    }

    // Create new subscription if required

    let created = false;

    if (!subscription) {
      subscription =
        await registration.pushManager.subscribe({
          userVisibleOnly: true,

          applicationServerKey,
        });

      created = true;
    }

    // Save subscription in database

    try {
      const response =
        await savePushSubscription(
          subscription
        );

      return {
        enabled: true,

        permission,

        subscription:
          subscription.toJSON(),

        response,
      };
    } catch (error) {
      if (created) {
        await subscription
          .unsubscribe()
          .catch(() => {});
      }

      throw error;
    }
  };

// ============================================
// DISABLE PUSH NOTIFICATIONS
// ============================================

export const disablePushNotifications =
  async () => {
    const subscription =
      await getCurrentPushSubscription();

    if (!subscription) {
      return {
        enabled: false,

        message:
          "No active push subscription",
      };
    }

    // Disable backend subscription first

    await apiClient.post(
      NOTIFICATION_ENDPOINTS.unsubscribe,
      {
        endpoint: subscription.endpoint,
      }
    );

    // Remove browser subscription

    await subscription.unsubscribe();

    // Close existing call notifications

    const registration =
      await navigator.serviceWorker.getRegistration(
        "/"
      );

    if (registration) {
      const notifications =
        await registration.getNotifications();

      notifications.forEach(
        (notification) => {
          if (
            notification.tag?.startsWith(
              "call-"
            )
          ) {
            notification.close();
          }
        }
      );
    }

    return {
      enabled: false,

      message:
        "Notifications disabled successfully",
    };
  };

// ============================================
// GET BACKEND NOTIFICATION STATUS
// ============================================

export const getNotificationStatus =
  async () => {
    const { data } = await apiClient.get(
      NOTIFICATION_ENDPOINTS.status
    );

    return data;
  };

// ============================================
// GET CURRENT DEVICE STATUS
// ============================================

export const getDeviceNotificationStatus =
  async () => {
    const supported =
      isNotificationSupported();

    const permission =
      getNotificationPermission();

    if (!supported) {
      return {
        supported: false,

        permission: "unsupported",

        subscribed: false,
      };
    }

    const subscription =
      await getCurrentPushSubscription();

    return {
      supported,

      permission,

      subscribed:
        permission === "granted" &&
        Boolean(subscription),
    };
  };

// ============================================
// VAPID PUBLIC KEY HOOK
// ============================================

export const useVapidPublicKey = (
  options = {}
) => {
  return useQuery({
    queryKey:
      NOTIFICATION_QUERY_KEYS.publicKey,

    queryFn: getVapidPublicKey,

    staleTime: Infinity,

    retry: false,

    ...options,
  });
};

// ============================================
// NOTIFICATION STATUS HOOK
// ============================================

export const useNotificationStatus = (
  options = {}
) => {
  return useQuery({
    queryKey:
      NOTIFICATION_QUERY_KEYS.status,

    queryFn: getNotificationStatus,

    staleTime: 0,

    retry: false,

    refetchOnWindowFocus: true,

    ...options,
  });
};

// ============================================
// DEVICE NOTIFICATION STATUS HOOK
// ============================================

export const useDeviceNotificationStatus = (
  options = {}
) => {
  return useQuery({
    queryKey: [
      "notifications",
      "device-status",
    ],

    queryFn: getDeviceNotificationStatus,

    staleTime: 0,

    retry: false,

    refetchOnWindowFocus: true,

    ...options,
  });
};

// ============================================
// ENABLE NOTIFICATIONS HOOK
// ============================================

export const useEnableNotifications = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: enablePushNotifications,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey:
          NOTIFICATION_QUERY_KEYS.all,
      });

      queryClient.invalidateQueries({
        queryKey: ["calls", "contacts"],
      });
    },
  });
};

// ============================================
// DISABLE NOTIFICATIONS HOOK
// ============================================

export const useDisableNotifications = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: disablePushNotifications,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey:
          NOTIFICATION_QUERY_KEYS.all,
      });

      queryClient.invalidateQueries({
        queryKey: ["calls", "contacts"],
      });
    },
  });
};

// ============================================
// COMBINED NOTIFICATION HOOK
// ============================================

export const useNotification = (
  options = {}
) => {
  const enabled =
    options.enabled !== false;

  const status =
    useNotificationStatus({
      enabled,
    });

  const deviceStatus =
    useDeviceNotificationStatus({
      enabled,
    });

  const enable =
    useEnableNotifications();

  const disable =
    useDisableNotifications();

  return {
    // Browser information

    isSupported:
      deviceStatus.data?.supported ??
      false,

    permission:
      deviceStatus.data?.permission ??
      "default",

    isDeviceSubscribed:
      deviceStatus.data?.subscribed ??
      false,

    // Backend information

    isEnabled:
      status.data?.data?.enabled ??
      false,

    activeDevices:
      status.data?.data?.activeDevices ??
      0,

    // Loading states

    isLoading:
      status.isLoading ||
      deviceStatus.isLoading,

    isEnabling:
      enable.isPending,

    isDisabling:
      disable.isPending,

    // Actions

    enableNotifications:
      enable.mutateAsync,

    disableNotifications:
      disable.mutateAsync,

    // Errors

    enableError:
      enable.error,

    disableError:
      disable.error,

    statusError:
      status.error,

    // Refresh

    refetchStatus: async () => {
      await Promise.all([
        status.refetch(),

        deviceStatus.refetch(),
      ]);
    },
  };
};