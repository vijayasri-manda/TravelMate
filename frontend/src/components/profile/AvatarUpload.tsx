import { Camera, Loader2, Trash2, Upload } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useProfile } from "@/hooks/useProfile";
import { validateAvatarFile } from "@/schemas/profileSchemas";
import { mapAuthError } from "@/utils/errorMapper";

function getInitials(name: string | null | undefined, email: string | undefined): string {
  const source = name?.trim() || email?.split("@")[0] || "TM";
  return source
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function AvatarUpload() {
  const {
    profile,
    uploadAvatar,
    isUploadingAvatar,
    removeAvatar,
    isRemovingAvatar,
  } = useProfile();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMessage(null);
    setSuccessMessage(null);

    const file = event.target.files?.[0];
    if (!file) return;

    const validationError = validateAvatarFile(file);
    if (validationError) {
      setErrorMessage(validationError);
      event.target.value = "";
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleCancelPreview = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSaveAvatar = async () => {
    if (!selectedFile) return;
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await uploadAvatar(selectedFile);
      handleCancelPreview();
      setSuccessMessage("Profile picture updated successfully.");
    } catch (err) {
      setErrorMessage(mapAuthError(err));
    }
  };

  const handleRemoveAvatar = async () => {
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await removeAvatar();
      handleCancelPreview();
      setSuccessMessage("Profile picture removed.");
    } catch (err) {
      setErrorMessage(mapAuthError(err));
    }
  };

  const displayImage = previewUrl || profile?.avatar_url || null;
  const initials = getInitials(profile?.full_name, profile?.email);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile Picture</CardTitle>
        <CardDescription>
          Upload a JPEG, PNG, or WebP photo up to 5 MB.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <ErrorMessage message={errorMessage} />
        <ErrorMessage variant="success" message={successMessage} />

        <div className="flex flex-col items-center gap-4 sm:flex-row">
          <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-border bg-primary/10 text-xl font-bold text-primary">
            {displayImage ? (
              <img
                src={displayImage}
                alt={profile?.full_name || "Traveler avatar"}
                className="h-full w-full object-cover"
              />
            ) : (
              <span>{initials}</span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleFileChange}
              aria-label="Choose profile picture"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploadingAvatar || isRemovingAvatar}
            >
              <Camera className="h-4 w-4" aria-hidden="true" />
              {profile?.avatar_url ? "Change Photo" : "Upload Photo"}
            </Button>

            {selectedFile && (
              <>
                <Button
                  type="button"
                  size="sm"
                  variant="accent"
                  onClick={handleSaveAvatar}
                  disabled={isUploadingAvatar}
                >
                  {isUploadingAvatar ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4" aria-hidden="true" />
                      Save Photo
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={handleCancelPreview}
                  disabled={isUploadingAvatar}
                >
                  Cancel
                </Button>
              </>
            )}

            {profile?.avatar_url && !selectedFile && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="text-destructive hover:text-destructive"
                onClick={handleRemoveAvatar}
                disabled={isRemovingAvatar}
              >
                {isRemovingAvatar ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                )}
                Remove
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

