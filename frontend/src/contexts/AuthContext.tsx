import React, { useCallback, useEffect, useRef, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { AuthContext } from "@/contexts/auth-context";
import {
  getSupabaseClient,
  isSupabaseConfigured,
} from "@/integrations/supabase/client";
import { authService } from "@/services/authService";
import { profileService } from "@/services/profileService";
import type { UserProfile } from "@/types/profile";
import { mapAuthError } from "@/utils/errorMapper";

async function fetchProfileWithGrace(userId: string): Promise<UserProfile | null> {
  const existing = await profileService.getProfile(userId);
  if (existing) return existing;

  // Brief retry in case the auth.users INSERT trigger is still committing
  await new Promise((resolve) => setTimeout(resolve, 350));
  return profileService.getProfile(userId);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const configured = isSupabaseConfigured();

  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(configured);
  const [profileLoading, setProfileLoading] = useState<boolean>(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  const profileRequestIdRef = useRef(0);

  const loadUserProfile = useCallback(async (userId: string): Promise<UserProfile | null> => {
    const requestId = ++profileRequestIdRef.current;
    setProfileLoading(true);
    setProfileError(null);

    try {
      const nextProfile = await fetchProfileWithGrace(userId);
      if (requestId !== profileRequestIdRef.current) return null;

      if (!nextProfile) {
        setProfile(null);
        setProfileError(
          "Your profile record could not be found. Please contact support or verify your database trigger migration."
        );
        return null;
      }

      setProfile(nextProfile);
      return nextProfile;
    } catch (err) {
      if (requestId !== profileRequestIdRef.current) return null;
      setProfileError(mapAuthError(err));
      return null;
    } finally {
      if (requestId === profileRequestIdRef.current) {
        setProfileLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!configured) {
      setLoading(false);
      return;
    }

    let isMounted = true;
    const supabase = getSupabaseClient();

    async function initializeSession() {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (!isMounted) return;

        if (error) {
          setSession(null);
          setUser(null);
          setProfile(null);
          setLoading(false);
          return;
        }

        const initialSession = data.session;
        setSession(initialSession);
        setUser(initialSession?.user ?? null);
        setLoading(false);

        if (initialSession?.user) {
          void loadUserProfile(initialSession.user.id);
        }
      } catch {
        if (!isMounted) return;
        setSession(null);
        setUser(null);
        setProfile(null);
        setLoading(false);
      }
    }

    void initializeSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!isMounted) return;

      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      setLoading(false);

      if (nextSession?.user) {
        void loadUserProfile(nextSession.user.id);
      } else {
        profileRequestIdRef.current += 1;
        setProfile(null);
        setProfileError(null);
        setProfileLoading(false);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [configured, loadUserProfile]);

  const refreshProfile = useCallback(async (): Promise<UserProfile | null> => {
    if (!user) return null;
    return loadUserProfile(user.id);
  }, [user, loadUserProfile]);

  const signOut = useCallback(async () => {
    await authService.signOut();
    profileRequestIdRef.current += 1;
    setSession(null);
    setUser(null);
    setProfile(null);
    setProfileError(null);
  }, []);

  const isAuthenticated = Boolean(user && session);
  const isEmailVerified = Boolean(user?.email_confirmed_at);

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        loading,
        profileLoading,
        profileError,
        isConfigured: configured,
        isAuthenticated,
        isEmailVerified,
        signOut,
        refreshProfile,
        setProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

