import { AuthShell } from "@/components/auth/AuthShell";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter the email address associated with your account and we will send you a secure recovery link."
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}

