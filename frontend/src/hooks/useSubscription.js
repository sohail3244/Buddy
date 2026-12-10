
"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import apiClient from "@/lib/apiClient";

// ============================================
// QUERY KEYS
// ============================================

export const SUBSCRIPTION_QUERY_KEYS = {
  all: ["subscriptions"],

  myPlan: () => [
    "subscriptions",
    "my-plan",
  ],

  history: (params) => [
    "subscriptions",
    "history",
    params,
  ],

  checkBooking: () => [
    "subscriptions",
    "check-booking",
  ],

  adminSubscriptions: (params) => [
    "subscriptions",
    "admin",
    "all",
    params,
  ],

  adminDetail: (id) => [
    "subscriptions",
    "admin",
    "detail",
    id,
  ],
};

// ============================================
// CONFIGURATION
// ============================================

const SUBSCRIPTION_REFRESH_INTERVAL = 30000;

// ============================================
// BUILD QUERY STRING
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

  const queryString = searchParams.toString();

  return queryString ? `?${queryString}` : "";
};

// ============================================
// CUSTOMER SUBSCRIPTION APIs
// ============================================

// Purchase subscription with optional coupon

const purchaseSubscription = async (payload) => {
  const { data } = await apiClient.post(
    "/subscriptions/purchase",
    payload
  );

  return data;
};

// Verify Razorpay payment

const verifySubscriptionPayment = async (
  payload
) => {
  const { data } = await apiClient.post(
    "/subscriptions/verify-payment",
    payload
  );

  return data;
};

// Get my active subscription

const getMySubscription = async () => {
  const { data } = await apiClient.get(
    "/subscriptions/my-plan"
  );

  return data;
};

// Get my subscription history

const getMySubscriptionHistory = async (
  params = {}
) => {
  const queryString = buildQueryString(params);

  const { data } = await apiClient.get(
    `/subscriptions/history${queryString}`
  );

  return data;
};

// Check booking permission

const checkBookingPermission = async () => {
  const { data } = await apiClient.get(
    "/subscriptions/check-booking"
  );

  return data;
};

// ============================================
// SUPER ADMIN SUBSCRIPTION APIs
// ============================================

// Get all customer subscriptions

const getAdminSubscriptions = async (
  params = {}
) => {
  const queryString = buildQueryString(params);

  const { data } = await apiClient.get(
    `/subscriptions/admin/all${queryString}`
  );

  return data;
};

// Get single subscription details

const getAdminSubscriptionById = async (id) => {
  const { data } = await apiClient.get(
    `/subscriptions/admin/${id}`
  );

  return data;
};

// Cancel customer subscription

const cancelSubscription = async (id) => {
  const { data } = await apiClient.patch(
    `/subscriptions/admin/${id}/cancel`
  );

  return data;
};

// ============================================
// CACHE INVALIDATION HELPER
// ============================================

const invalidateSubscriptionQueries = async (
  queryClient
) => {
  await Promise.all([
    queryClient.invalidateQueries({
      queryKey: SUBSCRIPTION_QUERY_KEYS.all,
    }),

    queryClient.invalidateQueries({
      queryKey: ["plans"],
    }),

    // Refresh coupon data and usage history

    queryClient.invalidateQueries({
      queryKey: ["coupons"],
    }),
  ]);
};

// ============================================
// CUSTOMER QUERY HOOKS
// ============================================

// Get my active subscription

export const useMySubscription = (
  options = {}
) => {
  return useQuery({
    queryKey:
      SUBSCRIPTION_QUERY_KEYS.myPlan(),

    queryFn: getMySubscription,

    staleTime: 0,

    retry: false,

    refetchInterval:
      SUBSCRIPTION_REFRESH_INTERVAL,

    refetchIntervalInBackground: false,

    refetchOnWindowFocus: true,

    refetchOnReconnect: true,

    refetchOnMount: true,

    ...options,
  });
};

// Get subscription history

export const useMySubscriptionHistory = (
  params = {},
  options = {}
) => {
  return useQuery({
    queryKey:
      SUBSCRIPTION_QUERY_KEYS.history(params),

    queryFn: () =>
      getMySubscriptionHistory(params),

    staleTime: 0,

    retry: false,

    refetchInterval:
      SUBSCRIPTION_REFRESH_INTERVAL,

    refetchIntervalInBackground: false,

    refetchOnWindowFocus: true,

    refetchOnReconnect: true,

    ...options,
  });
};

// Check whether customer can create booking

export const useCheckBookingPermission = (
  options = {}
) => {
  return useQuery({
    queryKey:
      SUBSCRIPTION_QUERY_KEYS.checkBooking(),

    queryFn: checkBookingPermission,

    staleTime: 0,

    retry: false,

    refetchInterval:
      SUBSCRIPTION_REFRESH_INTERVAL,

    refetchIntervalInBackground: false,

    refetchOnWindowFocus: true,

    refetchOnReconnect: true,

    refetchOnMount: true,

    ...options,
  });
};

// ============================================
// PURCHASE SUBSCRIPTION MUTATION
// ============================================

export const usePurchaseSubscription = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: purchaseSubscription,

    retry: false,

    onSuccess: async () => {
      await invalidateSubscriptionQueries(
        queryClient
      );
    },
  });
};

// ============================================
// VERIFY PAYMENT MUTATION
// ============================================

export const useVerifySubscriptionPayment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: verifySubscriptionPayment,

    retry: false,

    onSuccess: async () => {
      await invalidateSubscriptionQueries(
        queryClient
      );
    },
  });
};

// ============================================
// SUPER ADMIN QUERY HOOKS
// ============================================

// Get all subscriptions

export const useAdminSubscriptions = (
  params = {},
  options = {}
) => {
  return useQuery({
    queryKey:
      SUBSCRIPTION_QUERY_KEYS.adminSubscriptions(
        params
      ),

    queryFn: () =>
      getAdminSubscriptions(params),

    staleTime: 0,

    retry: false,

    refetchInterval:
      SUBSCRIPTION_REFRESH_INTERVAL,

    refetchIntervalInBackground: false,

    refetchOnWindowFocus: true,

    refetchOnReconnect: true,

    ...options,
  });
};

// Get subscription details

export const useAdminSubscriptionById = (
  id,
  options = {}
) => {
  return useQuery({
    queryKey:
      SUBSCRIPTION_QUERY_KEYS.adminDetail(id),

    queryFn: () =>
      getAdminSubscriptionById(id),

    staleTime: 0,

    retry: false,

    refetchOnWindowFocus: true,

    refetchOnReconnect: true,

    ...options,

    enabled:
      Boolean(id) &&
      options.enabled !== false,
  });
};

// ============================================
// ADMIN CANCEL SUBSCRIPTION MUTATION
// ============================================

export const useCancelSubscription = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cancelSubscription,

    retry: false,

    onSuccess: async () => {
      await invalidateSubscriptionQueries(
        queryClient
      );
    },
  });
};
