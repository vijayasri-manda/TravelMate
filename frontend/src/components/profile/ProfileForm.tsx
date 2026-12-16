import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useProfile } from "@/hooks/useProfile";
import {
  editProfileSchema,
  type EditProfileFormValues,
} from "@/schemas/profileSchemas";
import { TRAVEL_STYLES, type UserProfile } from "@/types/profile";
import { mapAuthError } from "@/utils/errorMapper";

interface ProfileFormProps {
  profile: UserProfile;
}

export function ProfileForm({ profile }: ProfileFormProps) {
  const navigate = useNavigate();
  const { updateProfile, isUpdatingProfile } = useProfile();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EditProfileFormValues>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: {
      full_name: profile.full_name || "",
      username: profile.username || "",
      phone: profile.phone || "",
      country: profile.country || "",
      bio: profile.bio || "",
      preferred_travel_style: profile.preferred_travel_style || "",
      preferred_destinations_text: (profile.preferred_destinations ?? []).join(", "),
    },
  });

  const onSubmit = async (values: EditProfileFormValues) => {
    setSubmitError(null);
    setSuccessMessage(null);

    const parsedDestinations = (values.preferred_destinations_text ?? "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    try {
      await updateProfile({
        full_name: values.full_name,
        username: values.username || null,
        phone: values.phone || null,
        country: values.country || null,
        bio: values.bio || null,
        preferred_travel_style: values.preferred_travel_style || null,
        preferred_destinations: parsedDestinations,
      });
      setSuccessMessage("Your profile changes have been saved.");
    } catch (err) {
      setSubmitError(mapAuthError(err));
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Personal Details &amp; Travel Preferences</CardTitle>
        <CardDescription>
          Update your profile information. To change your email or password,
          visit{" "}
          <Link to="/settings" className="font-medium text-primary hover:underline">
            Account Security
          </Link>
          .
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <ErrorMessage message={submitError} />
          <ErrorMessage variant="success" message={successMessage} />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="profile-full-name" className="text-sm font-medium">
                Full Name
              </label>
              <Input id="profile-full-name" {...register("full_name")} />
              {errors.full_name && (
                <p className="text-xs text-destructive">
                  {errors.full_name.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="profile-username" className="text-sm font-medium">
                Username
              </label>
              <Input id="profile-username" {...register("username")} />
              {errors.username && (
                <p className="text-xs text-destructive">
                  {errors.username.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="profile-phone" className="text-sm font-medium">
                Phone Number (Optional)
              </label>
              <Input
                id="profile-phone"
                type="tel"
                placeholder="+1 555 234 5678"
                {...register("phone")}
              />
              {errors.phone && (
                <p className="text-xs text-destructive">{errors.phone.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="profile-country" className="text-sm font-medium">
                Country
              </label>
              <Input
                id="profile-country"
                placeholder="India"
                {...register("country")}
              />
              {errors.country && (
                <p className="text-xs text-destructive">
                  {errors.country.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="profile-travel-style" className="text-sm font-medium">
              Preferred Travel Style
            </label>
            <select
              id="profile-travel-style"
              className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              {...register("preferred_travel_style")}
            >
              <option value="">Select a travel style</option>
              {TRAVEL_STYLES.map((style) => (
                <option key={style} value={style}>
                  {style}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="profile-preferred-destinations"
              className="text-sm font-medium"
            >
              Preferred Destinations (comma-separated)
            </label>
            <Input
              id="profile-preferred-destinations"
              placeholder="Kyoto, Munnar, Interlaken, Goa"
              {...register("preferred_destinations_text")}
            />
            {errors.preferred_destinations_text && (
              <p className="text-xs text-destructive">
                {errors.preferred_destinations_text.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="profile-bio" className="text-sm font-medium">
              Bio
            </label>
            <textarea
              id="profile-bio"
              rows={3}
              placeholder="Tell fellow travelers what inspires your journeys..."
              className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              {...register("bio")}
            />
            {errors.bio && (
              <p className="text-xs text-destructive">{errors.bio.message}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate("/profile")}
            >
              Back to Profile
            </Button>
            <Button type="submit" variant="accent" disabled={isUpdatingProfile}>
              {isUpdatingProfile ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Saving changes...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" aria-hidden="true" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

