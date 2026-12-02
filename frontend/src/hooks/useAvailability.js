
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { apiClient } from "@/lib/apiClient";

// ============================================
// QUERY KEYS
// ============================================

export const availabilityKeys = {
  all: ["availability"],

  mySchedule: () => [...availabilityKeys.all, "my-schedule"],

  publicSlots: (companionId, params) => [
    ...availabilityKeys.all,
    "public-slots",
    companionId,
    params,
  ],
};

// ============================================
// API FUNCTIONS
// ============================================

// POST /availability
const createAvailability = async (payload) => {
  const { data } = await apiClient.post("/availability", payload);
  return data;
};

// GET /availability/my-schedule
const getMyAvailability = async () => {
  const { data } = await apiClient.get("/availability/my-schedule");
  return data;
};

// PUT /availability
const updateAvailability = async (payload) => {
  const { data } = await apiClient.put("/availability", payload);
  return data;
};

// POST /availability/block-date
const blockDate = async (payload) => {
  const { data } = await apiClient.post(
    "/availability/block-date",
    payload
  );
  return data;
};

// DELETE /availability/block-date/:id
const removeBlockedDate = async (id) => {
  const { data } = await apiClient.delete(
    `/availability/block-date/${id}`
  );
  return data;
};

// GET /availability/companion/:id
const getPublicAvailableSlots = async ({ companionId, params }) => {
  const { data } = await apiClient.get(
    `/availability/companion/${companionId}`,
    {
      params,
    }
  );

  return data;
};

// ============================================
// CREATE AVAILABILITY HOOK
// ============================================

export const useCreateAvailability = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createAvailability,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: availabilityKeys.all,
      });
    },
  });
};

// ============================================
// GET MY AVAILABILITY HOOK
// ============================================

export const useMyAvailability = (options = {}) => {
  return useQuery({
    queryKey: availabilityKeys.mySchedule(),
    queryFn: getMyAvailability,
    ...options,
  });
};

// ============================================
// UPDATE AVAILABILITY HOOK
// ============================================

export const useUpdateAvailability = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateAvailability,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: availabilityKeys.all,
      });
    },
  });
};

// ============================================
// BLOCK DATE HOOK
// ============================================

export const useBlockDate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: blockDate,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: availabilityKeys.all,
      });
    },
  });
};

// ============================================
// REMOVE BLOCKED DATE HOOK
// ============================================

export const useRemoveBlockedDate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: removeBlockedDate,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: availabilityKeys.all,
      });
    },
  });
};

// ============================================
// PUBLIC AVAILABLE SLOTS HOOK
// ============================================

export const usePublicAvailableSlots = (
  companionId,
  params = {},
  options = {}
) => {
  return useQuery({
    queryKey: availabilityKeys.publicSlots(companionId, params),

    queryFn: () =>
      getPublicAvailableSlots({
        companionId,
        params,
      }),

    enabled: Boolean(companionId && params.date),
    ...options,
  });
};
