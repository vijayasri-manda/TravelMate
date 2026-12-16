import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";

export function LoginPage() {
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to access your trips, itineraries, budgets, and travel journal."
    >
      <LoginForm />
    </AuthShell>
  );
}

