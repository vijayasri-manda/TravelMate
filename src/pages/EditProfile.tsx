import { ArrowLeft, RefreshCw, UserX } from "lucide-react";
import { Link } from "react-router-dom";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { SectionHeader } from "@/components/common/SectionHeader";
import { AvatarUpload } from "@/components/profile/AvatarUpload";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { Button } from "@/components/ui/button";
import { useProfile } from "@/hooks/useProfile";

export function EditProfilePage() {
  const { profile, profileLoading, profileError, refreshProfile } = useProfile();

  return (
    <div className="container py-10 md:py-12">
      <div className="mx-auto max-w-4xl space-y-6">
        <SectionHeader
          title="Edit Profile"
          description="Update your profile photo, personal details, and preferred travel style."
          actions={
            <Button variant="outline" size="sm" asChild>
              <Link to="/profile">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to Profile
              </Link>
            </Button>
          }
        />

        {profileLoading ? (
          <LoadingSpinner label="Loading profile editor..." />
        ) : profileError ? (
          <div className="space-y-4">
            <ErrorMessage message={profileError} />
            <Button
              type="button"
              variant="outline"
              onClick={() => void refreshProfile()}
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Retry
            </Button>
          </div>
        ) : !profile ? (
          <EmptyState
            icon={UserX}
            title="Profile unavailable"
            description="Your profile record is missing. Try reloading before making changes."
            action={
              <Button
                type="button"
                variant="outline"
                onClick={() => void refreshProfile()}
              >
                Reload Profile
              </Button>
            }
          />
        ) : (
          <div className="space-y-6">
            <AvatarUpload />
            <ProfileForm profile={profile} />
          </div>
        )}
      </div>
    </div>
  );
}

