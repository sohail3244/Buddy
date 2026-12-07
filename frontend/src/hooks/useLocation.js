"use client";

import { useQuery } from "@tanstack/react-query";

import { apiClient } from "@/lib/apiClient";

export const LOCATION_ENDPOINTS = {
  states: "/locations/states",
  cities: "/locations/cities",
};

export const useIndianStates = () => {
  return useQuery({
    queryKey: ["locations", "states"],
    queryFn: async () => {
      const { data } = await apiClient.get(LOCATION_ENDPOINTS.states);
      return data;
    },
    retry: false,
    staleTime: 60 * 60 * 1000,
  });
};

export const useIndianCities = (state) => {
  return useQuery({
    queryKey: ["locations", "cities", state],
    queryFn: async () => {
      const { data } = await apiClient.get(LOCATION_ENDPOINTS.cities, {
        params: { state },
      });
      return data;
    },
    enabled: Boolean(state),
    retry: false,
    staleTime: 60 * 60 * 1000,
  });
};
