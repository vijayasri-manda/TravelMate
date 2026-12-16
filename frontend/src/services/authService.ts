import type { EmailOtpType, Session, User } from "@supabase/supabase-js";
import { getSupabaseClient } from "@/integrations/supabase/client";
import type { LoginPayload, SignupPayload } from "@/types/auth";
import { mapAuthError } from "@/utils/errorMapper";

export interface SignupResult {
  user: User | null;
  session: Session | null;
  needsEmailVerification: boolean;
}

function getAppOrigin(): string {
  return typeof window !== "undefined" ? window.location.origin : "";
}

export const authService = {
  async checkUsernameAvailable(username: string): Promise<boolean> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.rpc("is_username_available", {
      p_username: username.trim(),
    });

    if (error) {
      throw new Error(mapAuthError(error));
    }

    return Boolean(data);
  },

  async signUp(payload: SignupPayload): Promise<SignupResult> {
    const supabase = getSupabaseClient();

    const available = await this.checkUsernameAvailable(payload.username);
    if (!available) {
      throw new Error("That username is already taken. Please choose another.");
    }

    const { data, error } = await supabase.auth.signUp({
      email: payload.email.trim(),
      password: payload.password,
      options: {
        emailRedirectTo: `${getAppOrigin()}/verify-email`,
        data: {
          full_name: payload.fullName.trim(),
          username: payload.username.trim(),
        },
      },
    });

    if (error) {
      throw new Error(mapAuthError(error));
    }

    // Supabase returns an empty identities array when email enumeration protection
    // catches an already-registered email address.
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      throw new Error(
        "An account with this email address already exists. Try signing in or resetting your password."
      );
    }

    return {
      user: data.user,
      session: data.session,
      needsEmailVerification: !data.session,
    };
  },

  async signIn(payload: LoginPayload): Promise<{ user: User; session: Session }> {
    const supabase = getSupabaseClient();

    const { data, error } = await supabase.auth.signInWithPassword({
      email: payload.email.trim(),
      password: payload.password,
    });

    if (error) {
      throw new Error(mapAuthError(error));
    }

    if (!data.user || !data.session) {
      throw new Error("Unable to establish an active session. Please try again.");
    }

    return { user: data.user, session: data.session };
  },

  async signOut(): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase.auth.signOut();
    if (error) {
      throw new Error(mapAuthError(error));
    }
  },

  async resendVerificationEmail(email: string): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: email.trim(),
      options: {
        emailRedirectTo: `${getAppOrigin()}/verify-email`,
      },
    });

    if (error) {
      throw new Error(mapAuthError(error));
    }
  },

  async sendPasswordResetEmail(email: string): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${getAppOrigin()}/reset-password`,
    });

    if (error) {
      throw new Error(mapAuthError(error));
    }
  },

  async updatePassword(newPassword: string): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      throw new Error(mapAuthError(error));
    }
  },

  async changePasswordWithVerification(
    email: string,
    currentPassword: string,
    newPassword: string
  ): Promise<void> {
    const supabase = getSupabaseClient();

    const { error: verifyError } = await supabase.auth.signInWithPassword({
      email,
      password: currentPassword,
    });

    if (verifyError) {
      throw new Error("Your current password is incorrect.");
    }

    const { error: updateError } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (updateError) {
      throw new Error(mapAuthError(updateError));
    }
  },

  async requestEmailChange(newEmail: string): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase.auth.updateUser(
      { email: newEmail.trim() },
      { emailRedirectTo: `${getAppOrigin()}/verify-email` }
    );

    if (error) {
      throw new Error(mapAuthError(error));
    }
  },

  async verifyTokenHash(tokenHash: string, type: EmailOtpType): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type,
    });

    if (error) {
      throw new Error(mapAuthError(error));
    }
  },
};

