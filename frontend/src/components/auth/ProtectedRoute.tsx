import { Navigate, Outlet, useLocation } from "react-router-dom";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { useAuth } from "@/hooks/useAuth";

interface ProtectedRouteProps {
  requireVerifiedEmail?: boolean;
}

export function ProtectedRoute({
  requireVerifiedEmail = true,
}: ProtectedRouteProps) {
  const { isAuthenticated, isEmailVerified, loading, user } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="container flex min-h-[60vh] items-center justify-center">
        <LoadingSpinner label="Checking your session..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireVerifiedEmail && !isEmailVerified) {
    return (
      <Navigate
        to="/verify-email"
        state={{ email: user?.email, from: location }}
        replace
      />
    );
  }

  return <Outlet />;
}

