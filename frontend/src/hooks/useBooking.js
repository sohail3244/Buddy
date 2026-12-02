
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/apiClient";

// ============================================
// QUERY KEYS
// ============================================

export const BOOKING_QUERY_KEYS = {
  all: ["bookings"],

  myBookings: (params) => ["bookings", "my-bookings", params],

  detail: (id) => ["bookings", id],

  adminBookings: (params) => ["bookings", "admin", params],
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
// API FUNCTIONS
// ============================================

// Create Booking
const createBooking = async (payload) => {
  const { data } = await apiClient.post("/bookings", payload);
  return data;
};

// Get My Bookings
const getMyBookings = async (params) => {
  const queryString = buildQueryString(params);

  const { data } = await apiClient.get(
    `/bookings/my-bookings${queryString ? `?${queryString}` : ""}`
  );

  return data;
};

// Get Booking By ID
const getBookingById = async (id) => {
  const { data } = await apiClient.get(`/bookings/${id}`);
  return data;
};

// Cancel Booking
const cancelBooking = async ({ id, payload = {} }) => {
  const { data } = await apiClient.patch(
    `/bookings/${id}/cancel`,
    payload
  );

  return data;
};


// Companion Respond To Booking
const respondToBooking = async ({ id, payload = {} }) => {
  const { data } = await apiClient.patch(
    `/bookings/${id}/respond`,
    payload
  );

  return data;
};

// Admin Get All Bookings
const getAllBookings = async (params) => {
  const queryString = buildQueryString(params);

  const { data } = await apiClient.get(
    `/bookings/admin/all${queryString ? `?${queryString}` : ""}`
  );

  return data;
};

// Admin Update Booking Status
const updateAdminBookingStatus = async ({ id, ...payload }) => {
  const { data } = await apiClient.patch(
    `/bookings/admin/${id}/status`,
    payload
  );

  return data;
};

// ============================================
// CUSTOMER HOOKS
// ============================================

// Create Booking
export const useCreateBooking = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createBooking,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: BOOKING_QUERY_KEYS.all,
      });
    },
  });
};

// Get My Bookings
export const useMyBookings = (params = {}, options = {}) => {
  return useQuery({
    queryKey: BOOKING_QUERY_KEYS.myBookings(params),
    queryFn: () => getMyBookings(params),
    ...options,
  });
};

// Cancel Booking
export const useCancelBooking = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cancelBooking,

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: BOOKING_QUERY_KEYS.all,
      });

      if (variables?.id) {
        queryClient.invalidateQueries({
          queryKey: BOOKING_QUERY_KEYS.detail(variables.id),
        });
      }
    },
  });
};

// ============================================
// COMPANION OWNER HOOKS
// ============================================

// Accept / Reject Booking
export const useRespondToBooking = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: respondToBooking,

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: BOOKING_QUERY_KEYS.all,
      });

      if (variables?.id) {
        queryClient.invalidateQueries({
          queryKey: BOOKING_QUERY_KEYS.detail(variables.id),
        });
      }
    },
  });
};

// ============================================
// BOOKING DETAIL HOOK
// ============================================

export const useBookingById = (id, options = {}) => {
  return useQuery({
    queryKey: BOOKING_QUERY_KEYS.detail(id),
    queryFn: () => getBookingById(id),
    enabled: Boolean(id),
    ...options,
  });
};

// ============================================
// ADMIN HOOKS
// ============================================

// Get All Bookings
export const useAdminBookings = (params = {}, options = {}) => {
  return useQuery({
    queryKey: BOOKING_QUERY_KEYS.adminBookings(params),
    queryFn: () => getAllBookings(params),
    ...options,
  });
};

// Update Booking Status
export const useUpdateAdminBookingStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateAdminBookingStatus,

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: BOOKING_QUERY_KEYS.all,
      });

      if (variables?.id) {
        queryClient.invalidateQueries({
          queryKey: BOOKING_QUERY_KEYS.detail(variables.id),
        });
      }
    },
  });
};
