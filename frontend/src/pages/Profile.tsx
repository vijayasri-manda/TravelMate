import { RefreshCw, UserX } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { SectionHeader } from "@/components/common/SectionHeader";
import { ProfileCard } from "@/components/profile/ProfileCard";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";

export function ProfilePage() {
  const { isEmailVerified } = useAuth();
  const { profile, profileLoading, profileError, refreshProfile } = useProfile();

  return (
    <div className="container py-10 md:py-12">
      <div className="mx-auto max-w-4xl space-y-6">
        <SectionHeader
          title="My Profile"
          description="Manage your traveler identity, travel style, and account security."
        />

        {profileLoading ? (
          <LoadingSpinner label="Loading your profile..." />
        ) : profileError ? (
          <div className="space-y-4">
            <ErrorMessage message={profileError} />
            <Button
              type="button"
              variant="outline"
              onClick={() => void refreshProfile()}
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Retry Loading Profile
            </Button>
          </div>
        ) : !profile ? (
          <EmptyState
            icon={UserX}
            title="Profile not found"
            description="We could not locate your traveler profile record. Retry loading or verify your database trigger setup."
            action={
              <Button
                type="button"
                variant="outline"
                onClick={() => void refreshProfile()}
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Reload Profile
              </Button>
            }
          />
        ) : (
          <ProfileCard profile={profile} isEmailVerified={isEmailVerified} />
        )}
      </div>
    </div>
  );
}

