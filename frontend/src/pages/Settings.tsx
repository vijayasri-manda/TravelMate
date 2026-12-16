import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, Loader2, LogOut, Mail } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { PasswordStrengthMeter } from "@/components/auth/PasswordStrengthMeter";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { SectionHeader } from "@/components/common/SectionHeader";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import {
  changeEmailSchema,
  changePasswordSchema,
  type ChangeEmailFormValues,
  type ChangePasswordFormValues,
} from "@/schemas/authSchemas";
import { authService } from "@/services/authService";
import { mapAuthError } from "@/utils/errorMapper";

export function SettingsPage() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  const [emailError, setEmailError] = useState<string | null>(null);
  const [emailSuccess, setEmailSuccess] = useState<string | null>(null);

  const [logoutError, setLogoutError] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const passwordForm = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmNewPassword: "",
    },
  });

  const emailForm = useForm<ChangeEmailFormValues>({
    resolver: zodResolver(changeEmailSchema),
    defaultValues: {
      newEmail: user?.email ?? "",
    },
  });

  const newPasswordValue = passwordForm.watch("newPassword", "");

  const handlePasswordChange = async (values: ChangePasswordFormValues) => {
    setPasswordError(null);
    setPasswordSuccess(null);

    if (!user?.email) {
      setPasswordError("No authenticated email found for this session.");
      return;
    }

    try {
      await authService.changePasswordWithVerification(
        user.email,
        values.currentPassword,
        values.newPassword
      );
      passwordForm.reset();
      setPasswordSuccess("Your password has been updated securely.");
    } catch (err) {
      setPasswordError(mapAuthError(err));
    }
  };

  const handleEmailChange = async (values: ChangeEmailFormValues) => {
    setEmailError(null);
    setEmailSuccess(null);

    if (values.newEmail.trim().toLowerCase() === user?.email?.toLowerCase()) {
      setEmailError("Please enter a different email address.");
      return;
    }

    try {
      await authService.requestEmailChange(values.newEmail);
      setEmailSuccess(
        "Confirmation emails have been sent. Follow the verification link to complete your email change."
      );
    } catch (err) {
      setEmailError(mapAuthError(err));
    }
  };

  const handleLogout = async () => {
    setLogoutError(null);
    setLoggingOut(true);
    try {
      await signOut();
      navigate("/", { replace: true });
    } catch (err) {
      setLogoutError(mapAuthError(err));
      setLoggingOut(false);
    }
  };

  return (
    <div className="container py-10 md:py-12">
      <div className="mx-auto max-w-3xl space-y-6">
        <SectionHeader
          title="Account & Security Settings"
          description="Update your password, request a verified email change, or sign out of your active session."
        />

        {/* Change Password */}
        <Card>
          <CardHeader>
            <CardTitle>Change Password</CardTitle>
            <CardDescription>
              Verify your current password before setting a new one.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={passwordForm.handleSubmit(handlePasswordChange)}
              className="space-y-4"
              noValidate
            >
              <ErrorMessage message={passwordError} />
              <ErrorMessage variant="success" message={passwordSuccess} />

              <div className="space-y-1.5">
                <label htmlFor="current-password" className="text-sm font-medium">
                  Current Password
                </label>
                <Input
                  id="current-password"
                  type="password"
                  autoComplete="current-password"
                  {...passwordForm.register("currentPassword")}
                />
                {passwordForm.formState.errors.currentPassword && (
                  <p className="text-xs text-destructive">
                    {passwordForm.formState.errors.currentPassword.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="new-password" className="text-sm font-medium">
                  New Password
                </label>
                <Input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  {...passwordForm.register("newPassword")}
                />
                {passwordForm.formState.errors.newPassword && (
                  <p className="text-xs text-destructive">
                    {passwordForm.formState.errors.newPassword.message}
                  </p>
                )}
                <PasswordStrengthMeter password={newPasswordValue} />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="confirm-new-password"
                  className="text-sm font-medium"
                >
                  Confirm New Password
                </label>
                <Input
                  id="confirm-new-password"
                  type="password"
                  autoComplete="new-password"
                  {...passwordForm.register("confirmNewPassword")}
                />
                {passwordForm.formState.errors.confirmNewPassword && (
                  <p className="text-xs text-destructive">
                    {passwordForm.formState.errors.confirmNewPassword.message}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                disabled={passwordForm.formState.isSubmitting}
              >
                {passwordForm.formState.isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Updating password...
                  </>
                ) : (
                  <>
                    <KeyRound className="h-4 w-4" aria-hidden="true" />
                    Update Password
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Change Email */}
        <Card>
          <CardHeader>
            <CardTitle>Change Email Address</CardTitle>
            <CardDescription>
              Email updates use Supabase&apos;s confirmation flow to keep your
              account secure. Current email: <strong>{user?.email}</strong>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={emailForm.handleSubmit(handleEmailChange)}
              className="space-y-4"
              noValidate
            >
              <ErrorMessage message={emailError} />
              <ErrorMessage variant="success" message={emailSuccess} />

              <div className="space-y-1.5">
                <label htmlFor="new-email" className="text-sm font-medium">
                  New Email Address
                </label>
                <Input
                  id="new-email"
                  type="email"
                  autoComplete="email"
                  {...emailForm.register("newEmail")}
                />
                {emailForm.formState.errors.newEmail && (
                  <p className="text-xs text-destructive">
                    {emailForm.formState.errors.newEmail.message}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                variant="outline"
                disabled={emailForm.formState.isSubmitting}
              >
                {emailForm.formState.isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Sending confirmation...
                  </>
                ) : (
                  <>
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    Request Email Change
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Session Sign Out */}
        <Card className="border-destructive/20">
          <CardHeader>
            <CardTitle>Session Management</CardTitle>
            <CardDescription>
              End your active TravelMate session on this device.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <ErrorMessage message={logoutError} />
            <Button
              type="button"
              variant="destructive"
              onClick={handleLogout}
              disabled={loggingOut}
            >
              {loggingOut ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Signing out...
                </>
              ) : (
                <>
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Sign Out
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

