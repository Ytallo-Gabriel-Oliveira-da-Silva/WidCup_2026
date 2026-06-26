import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";

interface AdminContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  logout: () => void;
}

const AdminContext = createContext<AdminContextType>({
  isAuthenticated: false,
  isLoading: true,
  logout: () => {},
});

export function AdminProvider({ children }: { children: ReactNode }) {
  const [, navigate] = useLocation();
  const { data, isLoading } = trpc.admin.check.useQuery(undefined, {
    retry: false,
    refetchInterval: 5 * 60 * 1000, // re-check every 5 minutes
  });
  const logoutMutation = trpc.admin.logout.useMutation({
    onSuccess: () => navigate("/admin/login"),
  });

  const logout = () => logoutMutation.mutate();

  return (
    <AdminContext.Provider
      value={{
        isAuthenticated: data?.authenticated ?? false,
        isLoading,
        logout,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  return useContext(AdminContext);
}
