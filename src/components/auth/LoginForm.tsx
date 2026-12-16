import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loginSchema, type LoginFormValues } from "@/schemas/authSchemas";
import { authService } from "@/services/authService";
import { mapAuthError } from "@/utils/errorMapper";

export function LoginForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);

  const locationState = location.state as {
    from?: { pathname?: string };
    message?: string;
  } | null;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setSubmitError(null);
    setUnverifiedEmail(null);

    try {
      const { user } = await authService.signIn({
        email: values.email,
        password: values.password,
      });

      if (!user.email_confirmed_at) {
        navigate("/verify-email", {
          replace: true,
          state: { email: user.email ?? values.email },
        });
        return;
      }

      const destination = locationState?.from?.pathname || "/dashboard";
      navigate(destination, { replace: true });
    } catch (err) {
      const friendly = mapAuthError(err);
      setSubmitError(friendly);
      if (friendly.toLowerCase().includes("verify your email")) {
        setUnverifiedEmail(values.email.trim());
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {locationState?.message && (
        <ErrorMessage variant="success" message={locationState.message} />
      )}
      <ErrorMessage message={submitError} />

      {unverifiedEmail && (
        <div className="text-right text-xs">
          <Link
            to="/verify-email"
            state={{ email: unverifiedEmail }}
            className="font-semibold text-primary hover:underline"
          >
            Resend verification email &rarr;
          </Link>
        </div>
      )}

      <div className="space-y-1.5">
        <label htmlFor="login-email" className="text-sm font-medium">
          Email Address
        </label>
        <Input
          id="login-email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          {...register("email")}
        />
        {errors.email && (
          <p className="text-xs text-destructive">{errors.email.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="login-password" className="text-sm font-medium">
            Password
          </label>
          <Link
            to="/forgot-password"
            className="text-xs font-medium text-primary hover:underline"
          >
            Forgot password?
          </Link>
        </div>
        <div className="relative">
          <Input
            id="login-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            className="pr-10"
            {...register("password")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
        {errors.password && (
          <p className="text-xs text-destructive">{errors.password.message}</p>
        )}
      </div>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Signing in...
          </>
        ) : (
          <>
            <LogIn className="h-4 w-4" aria-hidden="true" />
            Sign In
          </>
        )}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        New to TravelMate?{" "}
        <Link to="/signup" className="font-semibold text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}

