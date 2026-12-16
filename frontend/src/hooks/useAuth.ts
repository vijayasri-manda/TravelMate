import { useContext } from "react";
import { AuthContext } from "@/contexts/auth-context";
import type { AuthContextValue } from "@/types/auth";

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export function useUser() {
  const { user, loading } = useAuth();
  return { user, loading };
}

export function useSession() {
  const { session, loading, isAuthenticated } = useAuth();
  return { session, loading, isAuthenticated };
}

