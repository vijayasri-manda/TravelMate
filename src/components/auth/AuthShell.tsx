import { Compass, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/common/BrandLogo";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  const { isConfigured } = useAuth();

  return (
    <div className="container py-10 md:py-16">
      <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-12 lg:items-center">
        {/* Travel inspiration side panel */}
        <div className="hidden lg:col-span-5 lg:block">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-primary/95 to-secondary p-8 text-primary-foreground shadow-elevated">
            <BrandLogo className="text-primary-foreground [&_span]:text-primary-foreground" />
            <h2 className="mt-8 font-display text-3xl font-bold leading-tight">
              Your entire journey, organized in one place.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-primary-foreground/85">
              Plan multi-day itineraries, track trip expenses in real time,
              save favourite escapes, and preserve memories securely with
              TravelMate.
            </p>

            <div className="mt-8 space-y-3 rounded-xl bg-white/10 p-4 backdrop-blur-sm">
              <div className="flex items-center gap-2.5 text-sm font-medium">
                <ShieldCheck className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <span>Protected by Supabase Auth &amp; Row Level Security</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm font-medium">
                <Compass className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <span>Private trips, collaborative groups &amp; photo journals</span>
              </div>
            </div>
          </div>
        </div>

        {/* Auth form card */}
        <div className="lg:col-span-7">
          <Card className="mx-auto max-w-lg shadow-elevated">
            <CardContent className="p-6 sm:p-8">
              <div className="mb-6 space-y-1.5">
                <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                  {title}
                </h1>
                <p className="text-sm text-muted-foreground">{subtitle}</p>
              </div>

              {!isConfigured && (
                <ErrorMessage
                  variant="info"
                  className="mb-5"
                  message="Supabase is not configured in .env yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable live authentication."
                />
              )}

              {children}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

