import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { Session, User } from "@supabase/supabase-js";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { AuthContext } from "@/contexts/auth-context";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { AppRoutes } from "@/routes/AppRoutes";
import {
  changePasswordSchema,
  loginSchema,
  signupSchema,
} from "@/schemas/authSchemas";
import {
  editProfileSchema,
  validateAvatarFile,
} from "@/schemas/profileSchemas";
import type { AuthContextValue } from "@/types/auth";
import type { UserProfile } from "@/types/profile";
import { mapAuthError } from "@/utils/errorMapper";
import { evaluatePasswordStrength } from "@/utils/passwordStrength";

function buildAuthValue(overrides: Partial<AuthContextValue> = {}): AuthContextValue {
  return {
    user: null,
    session: null,
    profile: null,
    loading: false,
    profileLoading: false,
    profileError: null,
    isConfigured: true,
    isAuthenticated: false,
    isEmailVerified: false,
    signOut: vi.fn().mockResolvedValue(undefined),
    refreshProfile: vi.fn().mockResolvedValue(null),
    setProfile: vi.fn(),
    ...overrides,
  };
}

function renderWithAuth(
  initialRoute: string,
  authOverrides: Partial<AuthContextValue> = {}
) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthContext.Provider value={buildAuthValue(authOverrides)}>
          <MemoryRouter
            initialEntries={[initialRoute]}
            future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
          >
            <AppRoutes />
          </MemoryRouter>
        </AuthContext.Provider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

const mockUser = {
  id: "11111111-1111-4111-8111-111111111111",
  email: "aarav@example.com",
  email_confirmed_at: "2026-12-16T08:00:00Z",
  user_metadata: { full_name: "Aarav Mehta" },
} as unknown as User;

const mockSession = {
  access_token: "test-access",
  user: mockUser,
} as unknown as Session;

const mockProfile: UserProfile = {
  id: mockUser.id,
  full_name: "Aarav Mehta",
  username: "aarav_travels",
  email: "aarav@example.com",
  avatar_url: null,
  bio: "Mountain & rail traveler",
  phone: "+91 9876543210",
  country: "India",
  preferred_travel_style: "Solo Explorer",
  preferred_destinations: ["Kyoto", "Munnar"],
  created_at: "2026-12-16T08:00:00Z",
  updated_at: "2026-12-16T08:00:00Z",
};

describe("Phase 3 Auth Schemas, Password Strength & Error Mapper", () => {
  it("enforces strong passwords, confirmation match, and terms acceptance on signup", () => {
    const valid = signupSchema.safeParse({
      fullName: "Aarav Mehta",
      username: "aarav_travels",
      email: "aarav@example.com",
      password: "Travel@2026!",
      confirmPassword: "Travel@2026!",
      acceptTerms: true,
    });
    expect(valid.success).toBe(true);

    const mismatch = signupSchema.safeParse({
      fullName: "Aarav Mehta",
      username: "aarav_travels",
      email: "aarav@example.com",
      password: "Travel@2026!",
      confirmPassword: "Different@2026!",
      acceptTerms: true,
    });
    expect(mismatch.success).toBe(false);

    const weak = signupSchema.safeParse({
      fullName: "Aarav Mehta",
      username: "aarav_travels",
      email: "aarav@example.com",
      password: "password",
      confirmPassword: "password",
      acceptTerms: true,
    });
    expect(weak.success).toBe(false);
  });

  it("evaluates password strength accurately", () => {
    expect(evaluatePasswordStrength("abc").score).toBeLessThanOrEqual(1);
    expect(evaluatePasswordStrength("Travel@2026!").score).toBe(4);
    expect(evaluatePasswordStrength("Travel@2026!").label).toBe("Very Strong");
  });

  it("validates login, change-password, profile, and avatar file constraints", () => {
    expect(
      loginSchema.safeParse({ email: "bad-email", password: "" }).success
    ).toBe(false);

    expect(
      changePasswordSchema.safeParse({
        currentPassword: "Old@Password1",
        newPassword: "Old@Password1",
        confirmNewPassword: "Old@Password1",
      }).success
    ).toBe(false);

    expect(
      editProfileSchema.safeParse({
        full_name: "Aarav Mehta",
        username: "aarav_travels",
        country: "India",
      }).success
    ).toBe(true);

    const invalidTypeFile = new File(["hello"], "doc.pdf", {
      type: "application/pdf",
    });
    expect(validateAvatarFile(invalidTypeFile)).toMatch(/JPEG, PNG, or WebP/i);

    const validImageFile = new File(["img"], "avatar.png", {
      type: "image/png",
    });
    expect(validateAvatarFile(validImageFile)).toBeNull();
  });

  it("maps Supabase errors to friendly user-facing messages", () => {
    expect(mapAuthError(new Error("Invalid login credentials"))).toMatch(
      /Incorrect email or password/i
    );
    expect(mapAuthError(new Error("Email not confirmed"))).toMatch(
      /verify your email/i
    );
    expect(mapAuthError(new Error("otp_expired"))).toMatch(/expired/i);
    expect(mapAuthError(new Error("Failed to fetch"))).toMatch(
      /internet connection/i
    );
  });
});

describe("Phase 3 Protected Routing & Auth UI", () => {
  it("redirects unauthenticated users from protected routes to login", () => {
    renderWithAuth("/dashboard", { isAuthenticated: false });
    expect(
      screen.getByRole("heading", { level: 1, name: /welcome back/i })
    ).toBeInTheDocument();
  });

  it("redirects unverified users to verify-email page", () => {
    renderWithAuth("/profile", {
      user: { ...mockUser, email_confirmed_at: undefined } as unknown as User,
      session: mockSession,
      isAuthenticated: true,
      isEmailVerified: false,
    });
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /verify your email address/i,
      })
    ).toBeInTheDocument();
  });

  it("redirects verified authenticated users away from login to dashboard", () => {
    renderWithAuth("/login", {
      user: mockUser,
      session: mockSession,
      profile: mockProfile,
      isAuthenticated: true,
      isEmailVerified: true,
    });
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /welcome back, aarav mehta/i,
      })
    ).toBeInTheDocument();
  });

  it("renders profile details and travel preferences for verified users", () => {
    renderWithAuth("/profile", {
      user: mockUser,
      session: mockSession,
      profile: mockProfile,
      isAuthenticated: true,
      isEmailVerified: true,
    });

    expect(screen.getByText("@aarav_travels")).toBeInTheDocument();
    expect(screen.getByText("Solo Explorer")).toBeInTheDocument();
    expect(screen.getByText("Kyoto")).toBeInTheDocument();
    expect(screen.getByText("Munnar")).toBeInTheDocument();
  });

  it("shows validation messages on empty login form submission and toggles password visibility", async () => {
    renderWithAuth("/login", { isAuthenticated: false });

    const passwordInput = screen.getByLabelText(/^password$/i);
    expect(passwordInput).toHaveAttribute("type", "password");

    fireEvent.click(screen.getByRole("button", { name: /show password/i }));
    expect(passwordInput).toHaveAttribute("type", "text");

    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/please enter a valid email address/i)
      ).toBeInTheDocument();
    });
  });

  it("displays password strength meter on signup", () => {
    renderWithAuth("/signup", { isAuthenticated: false });

    const passwordInput = screen.getByLabelText(/^password$/i);
    fireEvent.change(passwordInput, { target: { value: "Travel@2026!" } });

    expect(screen.getByText(/very strong/i)).toBeInTheDocument();
  });
});

