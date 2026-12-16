import { AuthShell } from "@/components/auth/AuthShell";
import { SignupForm } from "@/components/auth/SignupForm";

export function SignupPage() {
  return (
    <AuthShell
      title="Create your account"
      subtitle="Start planning smarter trips with collaborative itineraries and expense tracking."
    >
      <SignupForm />
    </AuthShell>
  );
}

