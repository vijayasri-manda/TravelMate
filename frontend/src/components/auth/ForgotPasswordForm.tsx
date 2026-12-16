import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Mail } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "@/schemas/authSchemas";
import { authService } from "@/services/authService";
import { mapAuthError } from "@/utils/errorMapper";

export function ForgotPasswordForm() {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setSubmitError(null);
    setSuccessMessage(null);

    try {
      await authService.sendPasswordResetEmail(values.email);
      setSuccessMessage(
        "If an account exists for that email address, we have sent a password recovery link. Check your inbox and spam folder."
      );
    } catch (err) {
      setSubmitError(mapAuthError(err));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <ErrorMessage message={submitError} />
      <ErrorMessage variant="success" message={successMessage} />

      <div className="space-y-1.5">
        <label htmlFor="forgot-email" className="text-sm font-medium">
          Registered Email Address
        </label>
        <Input
          id="forgot-email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          {...register("email")}
        />
        {errors.email && (
          <p className="text-xs text-destructive">{errors.email.message}</p>
        )}
      </div>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Sending recovery email...
          </>
        ) : (
          <>
            <Mail className="h-4 w-4" aria-hidden="true" />
            Send Password Reset Link
          </>
        )}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Remembered your password?{" "}
        <Link to="/login" className="font-semibold text-primary hover:underline">
          Back to Sign In
        </Link>
      </p>
    </form>
  );
}

