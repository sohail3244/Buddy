
"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { apiClient } from "@/lib/apiClient";

export const AUTH_QUERY_KEY = ["auth", "me"];

export const AUTH_ENDPOINTS = {
  login: "/auth/login",
  register: "/users/register",
  verifyOtp: "/users/verify-registration-otp",
  resendOtp: "/users/resend-registration-otp",
  me: "/auth/me",
  logout: "/auth/logout",

  // Customer Identity Verification
  verifications: "/users/verifications",
  verificationDetails: (id) => `/users/${id}/verification`,
  updateVerification: (id) => `/users/${id}/verification`,
  adminCustomers: "/users/admin/customers",
  updateCustomerStatus: (id) => `/users/admin/customers/${id}/status`,
  adminCustomerDetails: (id) => `/users/admin/customers/${id}`,
};

// Current authenticated user
export const useCurrentUser = () => {
  return useQuery({
    queryKey: AUTH_QUERY_KEY,
    queryFn: async () => {
      const { data } = await apiClient.get(AUTH_ENDPOINTS.me);
      return data;
    },
    retry: false,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
};

// Login
export const useLogin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (credentials) => {
      const { data } = await apiClient.post(
        AUTH_ENDPOINTS.login,
        credentials
      );

      return data;
    },

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: AUTH_QUERY_KEY,
      });
    },
  });
};

// Customer Registration
export const useRegister = () => {
  return useMutation({
    mutationFn: async (payload) => {
      const isFormData = payload instanceof FormData;

      const { data } = await apiClient.post(
        AUTH_ENDPOINTS.register,
        payload,
        {
          headers: isFormData
            ? {
              "Content-Type": "multipart/form-data",
            }
            : undefined,
        }
      );

      return data;
    },
  });
};

// Verify Email OTP
export const useVerifyEmailOtp = () => {
  return useMutation({
    mutationFn: async (otpData) => {
      const { data } = await apiClient.post(
        AUTH_ENDPOINTS.verifyOtp,
        otpData
      );

      return data;
    },
  });
};

// Resend Email OTP
export const useResendEmailOtp = () => {
  return useMutation({
    mutationFn: async (emailData) => {
      const { data } = await apiClient.post(
        AUTH_ENDPOINTS.resendOtp,
        emailData
      );

      return data;
    },
  });
};

// Logout
export const useLogout = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const { data } = await apiClient.post(
        AUTH_ENDPOINTS.logout
      );

      return data;
    },

    onSuccess: () => {
      queryClient.setQueryData(AUTH_QUERY_KEY, null);

      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] === "auth",
      });
    },
  });
};

// Get Customer Verifications By Status
export const usePendingVerifications = (status = "PENDING") => {
  return useQuery({
    queryKey: ["auth", "verifications", status],

    queryFn: async () => {
      const { data } = await apiClient.get(
        AUTH_ENDPOINTS.verifications,
        {
          params: { status },
        }
      );

      return data;
    },

    retry: false,
  });
};

// Get Customer Verification Details
export const useVerificationDetails = (userId) => {
  return useQuery({
    queryKey: ["auth", "verification", userId],

    queryFn: async () => {
      const { data } = await apiClient.get(
        AUTH_ENDPOINTS.verificationDetails(userId)
      );

      return data;
    },

    enabled: Boolean(userId),
    retry: false,
  });
};

// Approve / Reject Customer Verification
export const useUpdateVerificationStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, status, rejectionReason }) => {
      const { data } = await apiClient.patch(
        AUTH_ENDPOINTS.updateVerification(userId),
        {
          status,
          rejectionReason,
        }
      );

      return data;
    },

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["auth", "verifications"],
      });

      queryClient.invalidateQueries({
        queryKey: ["auth", "verification", variables.userId],
      });
    },
  });
};

// Combined Auth Hook
export const useAuth = () => {
  const currentUser = useCurrentUser();
  const login = useLogin();
  const register = useRegister();
  const verifyOtp = useVerifyEmailOtp();
  const resendOtp = useResendEmailOtp();
  const logout = useLogout();

  const user = currentUser.data?.data?.user ?? null;

  return {
    user,
    isAuthenticated: Boolean(user),
    isLoading: currentUser.isLoading,
    isFetching: currentUser.isFetching,
    authError: currentUser.error,

    login: login.mutateAsync,
    isLoggingIn: login.isPending,
    loginError: login.error,

    register: register.mutateAsync,
    isRegistering: register.isPending,
    registerError: register.error,

    verifyOtp: verifyOtp.mutateAsync,
    isVerifyingOtp: verifyOtp.isPending,
    verifyOtpError: verifyOtp.error,

    resendOtp: resendOtp.mutateAsync,
    isResendingOtp: resendOtp.isPending,
    resendOtpError: resendOtp.error,

    logout: logout.mutateAsync,
    isLoggingOut: logout.isPending,
    logoutError: logout.error,

    refetchUser: currentUser.refetch,
  };
};


export const getAdminCustomers = async ({
  page = 1,
  limit = 10,
  search = "",
  status = "ALL",
}) => {
  const currentPage = Math.max(Number(page) || 1, 1);
  const pageLimit = Math.min(Math.max(Number(limit) || 10, 1), 100);

  if (!["ALL", "ACTIVE", "INACTIVE"].includes(status)) {
    throw createError("Invalid account status", 400);
  }

  const where = {
    role: "CUSTOMER",
    ...(status !== "ALL" && { status }),
    ...(search.trim() && {
      OR: [
        { name: { contains: search.trim() } },
        { email: { contains: search.trim() } },
        { phone: { contains: search.trim() } },
        { mobileNumber: { contains: search.trim() } },
      ],
    }),
  };

  const [customers, total] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        mobileNumber: true,
        status: true,
        dateOfBirth: true,
        gender: true,
        state: true,
        city: true,
        profilePhoto: true,
        galleryPhotos: true,
        emailVerified: true,
        phoneVerified: true,
        createdAt: true,
        lastLoginAt: true,
      },
      orderBy: { createdAt: "desc" },
      skip: (currentPage - 1) * pageLimit,
      take: pageLimit,
    }),

    prisma.user.count({ where }),
  ]);

  return {
    customers,
    pagination: {
      page: currentPage,
      limit: pageLimit,
      total,
      totalPages: Math.ceil(total / pageLimit),
    },
  };
};

export const updateCustomerAccountStatus = async (userId, status) => {
  if (!["ACTIVE", "INACTIVE"].includes(status)) {
    throw createError("Only ACTIVE and INACTIVE statuses are allowed", 400);
  }

  const customer = await prisma.user.findFirst({
    where: {
      id: userId,
      role: "CUSTOMER",
    },
    select: { id: true },
  });

  if (!customer) {
    throw createError("Customer not found", 404);
  }

  return prisma.user.update({
    where: { id: userId },
    data: { status },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      mobileNumber: true,
      status: true,
    },
  });
};


export const useAdminCustomers = (params = {}) => {
  return useQuery({
    queryKey: ["admin", "customers", params],
    queryFn: async () => {
      const { data } = await apiClient.get(
        AUTH_ENDPOINTS.adminCustomers,
        { params }
      );
      return data;
    },
    retry: false,
  });
};

export const useUpdateCustomerStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, status }) => {
      const { data } = await apiClient.patch(
        AUTH_ENDPOINTS.updateCustomerStatus(userId),
        { status }
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["admin", "customers"],
      });
    },
  });
};



export const useAdminCustomerDetails = (id) => {
  return useQuery({
    queryKey: ["admin", "customer", id],
    queryFn: async () => {
      const { data } = await apiClient.get(
        AUTH_ENDPOINTS.adminCustomerDetails(id)
      );

      return data;
    },
    enabled: !!id,
    retry: false,
  });
};


