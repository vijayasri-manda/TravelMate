import {
  ArrowRight,
  CalendarClock,
  Camera,
  Compass,
  Heart,
  MapPin,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const PLATFORM_FEATURES = [
  {
    icon: Compass,
    title: "Destination Discovery",
    description:
      "Search beaches, mountains, heritage sites, wildlife reserves, and international escapes with budget & seasonal filters.",
    accentClass: "bg-primary/10 text-primary",
  },
  {
    icon: CalendarClock,
    title: "Day-wise Itineraries",
    description:
      "Structure every day of your trip with timed activities, locations, cost estimates, and drag-free reordering.",
    accentClass: "bg-secondary/15 text-secondary",
  },
  {
    icon: Wallet,
    title: "Budget & Expense Tracker",
    description:
      "Monitor spending across 7 travel categories with visual charts, daily summaries, and over-budget alerts.",
    accentClass: "bg-accent/15 text-accent",
  },
  {
    icon: MapPin,
    title: "Interactive Travel Maps",
    description:
      "Explore destinations, trip routes, and itinerary stops on real OpenStreetMap layers powered by Leaflet.",
    accentClass: "bg-primary/10 text-primary",
  },
  {
    icon: Camera,
    title: "Travel Journal & Gallery",
    description:
      "Capture trip memories with secure photo storage, captions, and curated trip albums.",
    accentClass: "bg-secondary/15 text-secondary",
  },
  {
    icon: ShieldCheck,
    title: "Private & Group Security",
    description:
      "PostgreSQL Row Level Security protects private trips, shared group itineraries, and user reviews.",
    accentClass: "bg-accent/15 text-accent",
  },
];

const TRAVEL_CATEGORIES: { label: string; category: string }[] = [
  { label: "Beaches", category: "Beaches" },
  { label: "Mountains", category: "Mountains" },
  { label: "Historical Places", category: "Historical places" },
  { label: "Religious Destinations", category: "Religious destinations" },
  { label: "Adventure", category: "Adventure destinations" },
  { label: "Wildlife", category: "Wildlife" },
  { label: "Hill Stations", category: "Hill stations" },
  { label: "International", category: "International destinations" },
];

export function LandingPage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border/60 bg-gradient-to-b from-primary/[0.06] via-background to-background">
        <div className="container py-16 md:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <Badge variant="secondary" className="mb-4 px-3 py-1">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              All-in-one Smart Travel Companion
            </Badge>

            <h1 className="font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl md:text-6xl">
              Plan every journey with{" "}
              <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
                clarity &amp; confidence
              </span>
            </h1>

            <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              TravelMate brings destination discovery, smart trip planning,
              day-by-day itineraries, real-time expense tracking, interactive
              maps, and your photo journal into one unified platform.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button size="lg" variant="accent" asChild>
                <Link to="/register">
                  Create Free Account
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/explore">
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  Explore Destinations
                </Link>
              </Button>
            </div>

            {/* Category Pills */}
            <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
              {TRAVEL_CATEGORIES.map(({ label, category }) => (
                <Link
                  key={label}
                  to={`/explore?category=${encodeURIComponent(category)}`}
                  className="rounded-full"
                >
                  <Badge
                    variant="outline"
                    className="bg-card/80 px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                  >
                    {label}
                  </Badge>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Core Modules Grid */}
      <section className="container py-16 md:py-20">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <Badge variant="default" className="mb-3">
            Platform Architecture
          </Badge>
          <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Everything a traveler needs, organized in one place
          </h2>
          <p className="mt-3 text-muted-foreground">
            Designed for solo travelers, students, families, and group trips
            with end-to-end PostgreSQL persistence and security.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {PLATFORM_FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card
                key={feature.title}
                className="group hover:-translate-y-0.5 hover:shadow-elevated"
              >
                <CardHeader>
                  <div
                    className={`mb-3 flex h-11 w-11 items-center justify-center rounded-xl ${feature.accentClass}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <CardTitle>{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Production Ready CTA Section */}
      <section className="container pb-20">
        <Card className="border-primary/20 bg-gradient-to-br from-primary/[0.04] via-card to-secondary/[0.04]">
          <CardContent className="flex flex-col items-start justify-between gap-6 p-8 md:flex-row md:items-center">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Badge variant="success">Ready to Explore</Badge>
                <span className="text-xs font-medium text-muted-foreground">
                  Powered by Supabase PostgreSQL, Leaflet &amp; OpenStreetMap
                </span>
              </div>
              <h3 className="font-display text-2xl font-bold">
                Start organizing your next trip in one workspace
              </h3>
              <p className="max-w-2xl text-sm text-muted-foreground">
                Discover curated destinations, map day-by-day itineraries, track
                multi-currency expenses with analytics, and preserve private
                memories with PostgreSQL Row Level Security.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Button variant="outline" asChild>
                <Link to="/explore/map">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  Explore World Map
                </Link>
              </Button>
              <Button variant="secondary" asChild>
                <Link to="/dashboard">
                  <Heart className="h-4 w-4" aria-hidden="true" />
                  Open Workspace
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

