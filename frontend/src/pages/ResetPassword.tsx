import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AuthShell } from "@/components/auth/AuthShell";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { authService } from "@/services/authService";
import { mapAuthError } from "@/utils/errorMapper";

export function ResetPasswordPage() {
  const { session, loading: authLoading } = useAuth();
  const [searchParams] = useSearchParams();
  const [verifyingToken, setVerifyingToken] = useState(false);
  const [tokenError, setTokenError] = useState<string | null>(null);

  useEffect(() => {
    const hashParams = new URLSearchParams(
      window.location.hash.replace(/^#/, "")
    );
    const urlError =
      searchParams.get("error_description") ||
      hashParams.get("error_description") ||
      searchParams.get("error") ||
      hashParams.get("error");

    if (urlError) {
      setTokenError(
        "This password reset link is invalid or has expired. Please request a new one."
      );
      return;
    }

    const tokenHash = searchParams.get("token_hash");
    const type = searchParams.get("type");

    if (tokenHash && type === "recovery" && !session) {
      setVerifyingToken(true);
      authService
        .verifyTokenHash(tokenHash, "recovery")
        .catch((err) => {
          setTokenError(mapAuthError(err));
        })
        .finally(() => {
          setVerifyingToken(false);
        });
    }
  }, [searchParams, session]);

  return (
    <AuthShell
      title="Choose a new password"
      subtitle="Create a strong password that you do not use on any other website."
    >
      {authLoading || verifyingToken ? (
        <LoadingSpinner label="Validating recovery link..." />
      ) : tokenError ? (
        <div className="space-y-4">
          <ErrorMessage message={tokenError} />
          <Button variant="outline" className="w-full" asChild>
            <Link to="/forgot-password">Request a New Reset Link</Link>
          </Button>
        </div>
      ) : !session ? (
        <div className="space-y-4">
          <ErrorMessage
            variant="info"
            message="Open the password recovery link sent to your email to verify your identity before setting a new password."
          />
          <Button variant="outline" className="w-full" asChild>
            <Link to="/forgot-password">Send Reset Link</Link>
          </Button>
        </div>
      ) : (
        <ResetPasswordForm />
      )}
    </AuthShell>
  );
}

