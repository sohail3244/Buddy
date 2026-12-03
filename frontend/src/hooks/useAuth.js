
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
