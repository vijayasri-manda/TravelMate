import {
  Calendar,
  Compass,
  Edit3,
  Globe2,
  Mail,
  MapPin,
  Phone,
  Settings,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { UserProfile } from "@/types/profile";

interface ProfileCardProps {
  profile: UserProfile;
  isEmailVerified: boolean;
}

export function ProfileCard({ profile, isEmailVerified }: ProfileCardProps) {
  const initials = (profile.full_name || profile.email || "TM")
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  const joinedDate = new Date(profile.created_at).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="space-y-6">
      {/* Identity Header Card */}
      <Card>
        <CardContent className="flex flex-col justify-between gap-6 p-6 sm:flex-row sm:items-center">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-primary/20 bg-primary/10 font-display text-2xl font-bold text-primary">
              {profile.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={profile.full_name || "Profile picture"}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>{initials}</span>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-2xl font-bold">
                  {profile.full_name || "Traveler"}
                </h2>
                {isEmailVerified && (
                  <Badge variant="success">Verified Account</Badge>
                )}
              </div>

              <p className="text-sm font-medium text-secondary">
                {profile.username ? `@${profile.username}` : "Username not set"}
              </p>

              {profile.bio && (
                <p className="max-w-xl text-sm text-muted-foreground">
                  {profile.bio}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="default" size="sm" asChild>
              <Link to="/profile/edit">
                <Edit3 className="h-4 w-4" aria-hidden="true" />
                Edit Profile
              </Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link to="/settings">
                <Settings className="h-4 w-4" aria-hidden="true" />
                Security
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Details & Travel Preferences */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Personal &amp; Account Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center gap-3 text-muted-foreground">
              <Mail className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span className="font-medium text-foreground">{profile.email}</span>
            </div>
            <div className="flex items-center gap-3 text-muted-foreground">
              <Phone className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span>{profile.phone || "No phone number added"}</span>
            </div>
            <div className="flex items-center gap-3 text-muted-foreground">
              <Globe2 className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span>{profile.country || "Country not specified"}</span>
            </div>
            <div className="flex items-center gap-3 text-muted-foreground">
              <Calendar className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span>Member since {joinedDate}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Travel Preferences</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                <Compass className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                Preferred Travel Style
              </div>
              <p className="font-medium text-foreground">
                {profile.preferred_travel_style || "Not selected yet"}
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                <MapPin className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                Bucket-List Destinations
              </div>
              {profile.preferred_destinations &&
              profile.preferred_destinations.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {profile.preferred_destinations.map((dest) => (
                    <Badge key={dest} variant="secondary">
                      {dest}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">
                  No preferred destinations added yet.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

