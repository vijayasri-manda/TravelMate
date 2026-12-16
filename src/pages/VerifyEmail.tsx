import type { EmailOtpType } from "@supabase/supabase-js";
import { CheckCircle2, Loader2, MailCheck, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { AuthShell } from "@/components/auth/AuthShell";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { authService } from "@/services/authService";
import { mapAuthError } from "@/utils/errorMapper";

export function VerifyEmailPage() {
  const { isAuthenticated, isEmailVerified, user, signOut } = useAuth();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const locationState = location.state as { email?: string } | null;
  const [emailInput, setEmailInput] = useState(
    locationState?.email || user?.email || ""
  );
  const [verifying, setVerifying] = useState(false);
  const [verifiedNow, setVerifiedNow] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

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
      setErrorMessage(
        "Your verification link has expired or is invalid. Enter your email below to request a new link."
      );
      return;
    }

    const tokenHash = searchParams.get("token_hash");
    const type = searchParams.get("type") as EmailOtpType | null;

    if (tokenHash && type) {
      setVerifying(true);
      authService
        .verifyTokenHash(tokenHash, type)
        .then(() => {
          setVerifiedNow(true);
          setSuccessMessage(
            "Your email address has been verified! You can now access your dashboard."
          );
        })
        .catch((err) => {
          setErrorMessage(mapAuthError(err));
        })
        .finally(() => {
          setVerifying(false);
        });
    }
  }, [searchParams]);

  const handleResend = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!emailInput.trim()) {
      setErrorMessage("Please enter your registered email address.");
      return;
    }

    setResending(true);
    try {
      await authService.resendVerificationEmail(emailInput);
      setSuccessMessage(
        `A fresh verification email has been sent to ${emailInput.trim()}.`
      );
    } catch (err) {
      setErrorMessage(mapAuthError(err));
    } finally {
      setResending(false);
    }
  };

  if (verifying) {
    return (
      <AuthShell
        title="Verifying your email"
        subtitle="Please wait while we confirm your verification link."
      >
        <LoadingSpinner label="Confirming your email address..." />
      </AuthShell>
    );
  }

  if (verifiedNow || (isAuthenticated && isEmailVerified)) {
    return (
      <AuthShell
        title="Email verified"
        subtitle="Your TravelMate account is active and ready for planning."
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-xl border border-success/30 bg-success/10 p-4 text-sm text-success">
            <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>
              Your email address is confirmed. Head to your dashboard to start
              building trips.
            </span>
          </div>
          <Button variant="accent" className="w-full" asChild>
            <Link to="/dashboard">Go to Dashboard</Link>
          </Button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Verify your email address"
      subtitle="We sent a confirmation link to your inbox. Please verify your email before accessing private trip planning features."
    >
      <div className="space-y-5">
        <ErrorMessage message={errorMessage} />
        <ErrorMessage variant="success" message={successMessage} />

        <div className="flex items-start gap-3 rounded-xl border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
          <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-medium text-foreground">Check your inbox</p>
            <p>
              Click the confirmation link inside the email from TravelMate. If
              you do not see it within a minute, check your spam folder or
              resend below.
            </p>
          </div>
        </div>

        <form onSubmit={handleResend} className="space-y-3">
          <div className="space-y-1.5">
            <label htmlFor="verify-resend-email" className="text-sm font-medium">
              Email Address
            </label>
            <Input
              id="verify-resend-email"
              type="email"
              placeholder="you@example.com"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
            />
          </div>

          <Button
            type="submit"
            variant="outline"
            className="w-full"
            disabled={resending}
          >
            {resending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Sending verification email...
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Resend Verification Email
              </>
            )}
          </Button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
          <Link to="/login" className="font-medium text-primary hover:underline">
            Back to Sign In
          </Link>
          {isAuthenticated && (
            <button
              type="button"
              onClick={() => void signOut()}
              className="font-medium text-destructive hover:underline"
            >
              Sign out
            </button>
          )}
        </div>
      </div>
    </AuthShell>
  );
}

