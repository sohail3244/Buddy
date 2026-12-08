"use client";

import { useState } from "react";

import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";

import SocketProvider from "@/providers/SocketProvider";

import CallProvider from "@/providers/CallProvider";

export default function Providers({
  children,
}) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,

            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <SocketProvider>
        <CallProvider>
          {children}
        </CallProvider>
      </SocketProvider>
    </QueryClientProvider>
  );
}