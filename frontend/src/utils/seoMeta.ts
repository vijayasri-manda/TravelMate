export interface RouteSeoMetadata {
  title: string;
  description: string;
  noIndex: boolean;
}

const DEFAULT_META: RouteSeoMetadata = {
  title: "TravelMate — Smart Travel Planning & Management",
  description:
    "Discover destinations, plan daily itineraries, track travel budgets, explore OpenStreetMap routes, and capture travel memories with TravelMate.",
  noIndex: false,
};

const ROUTE_RULES: { prefix: string; meta: RouteSeoMetadata }[] = [
  {
    prefix: "/explore/map",
    meta: {
      title: "Explore Destinations Map — TravelMate",
      description:
        "Browse global travel destinations on an interactive OpenStreetMap explorer with category, country, and budget filters.",
      noIndex: false,
    },
  },
  {
    prefix: "/explore",
    meta: {
      title: "Explore Destinations — TravelMate",
      description:
        "Discover beaches, mountain retreats, heritage sites, and international destinations with budgets, best seasons, and community ratings.",
      noIndex: false,
    },
  },
  {
    prefix: "/destinations/",
    meta: {
      title: "Destination Details & Reviews — TravelMate",
      description:
        "View destination coordinates, estimated daily budgets, travel tips, and verified community reviews on TravelMate.",
      noIndex: false,
    },
  },
  {
    prefix: "/terms",
    meta: {
      title: "Terms of Service — TravelMate",
      description: "TravelMate platform terms of service.",
      noIndex: false,
    },
  },
  {
    prefix: "/privacy",
    meta: {
      title: "Privacy Policy — TravelMate",
      description: "TravelMate privacy and data protection policy.",
      noIndex: false,
    },
  },
  {
    prefix: "/login",
    meta: {
      title: "Sign In — TravelMate",
      description: "Sign in to access your TravelMate trips and itineraries.",
      noIndex: true,
    },
  },
  {
    prefix: "/signup",
    meta: {
      title: "Create Account — TravelMate",
      description: "Register for a TravelMate account.",
      noIndex: true,
    },
  },
  {
    prefix: "/register",
    meta: {
      title: "Create Account — TravelMate",
      description: "Register for a TravelMate account.",
      noIndex: true,
    },
  },
  {
    prefix: "/forgot-password",
    meta: {
      title: "Forgot Password — TravelMate",
      description: "Reset your TravelMate account password.",
      noIndex: true,
    },
  },
  {
    prefix: "/reset-password",
    meta: {
      title: "Reset Password — TravelMate",
      description: "Choose a new password for your TravelMate account.",
      noIndex: true,
    },
  },
  {
    prefix: "/verify-email",
    meta: {
      title: "Verify Email — TravelMate",
      description: "Verify your email address to activate TravelMate features.",
      noIndex: true,
    },
  },
  {
    prefix: "/dashboard",
    meta: {
      title: "Dashboard — TravelMate",
      description: "Personal travel overview, trip stats, and upcoming schedule.",
      noIndex: true,
    },
  },
  {
    prefix: "/my-trips",
    meta: {
      title: "My Trips — TravelMate",
      description: "Manage upcoming, ongoing, and completed trips.",
      noIndex: true,
    },
  },
  {
    prefix: "/trips",
    meta: {
      title: "Trip Workspace — TravelMate",
      description: "Private trip itinerary, budget, map, and member workspace.",
      noIndex: true,
    },
  },
  {
    prefix: "/itinerary",
    meta: {
      title: "Day-wise Itinerary — TravelMate",
      description: "Plan and reorder daily trip activities.",
      noIndex: true,
    },
  },
  {
    prefix: "/budget",
    meta: {
      title: "Travel Budget & Expenses — TravelMate",
      description: "Track spending, upload receipts, and monitor trip budgets.",
      noIndex: true,
    },
  },
  {
    prefix: "/favorites",
    meta: {
      title: "Saved Favourites — TravelMate",
      description: "Your saved favourite destinations.",
      noIndex: true,
    },
  },
  {
    prefix: "/favourites",
    meta: {
      title: "Saved Favourites — TravelMate",
      description: "Your saved favourite destinations.",
      noIndex: true,
    },
  },
  {
    prefix: "/journal/create",
    meta: {
      title: "Write Journal Entry — TravelMate",
      description: "Create a new travel journal story.",
      noIndex: true,
    },
  },
  {
    prefix: "/journal/gallery",
    meta: {
      title: "Travel Photo Gallery — TravelMate",
      description: "Private travel photo memories.",
      noIndex: true,
    },
  },
  {
    prefix: "/journal",
    meta: {
      title: "Travel Journal — TravelMate",
      description: "Personal travel memories and shared stories.",
      noIndex: true,
    },
  },
  {
    prefix: "/profile",
    meta: {
      title: "Profile — TravelMate",
      description: "Manage your TravelMate profile and preferences.",
      noIndex: true,
    },
  },
  {
    prefix: "/settings",
    meta: {
      title: "Account Security — TravelMate",
      description: "Manage email and password settings.",
      noIndex: true,
    },
  },
];

export function resolveRouteSeoMetadata(pathname: string): RouteSeoMetadata {
  if (pathname === "/") return DEFAULT_META;
  for (const rule of ROUTE_RULES) {
    if (pathname.startsWith(rule.prefix)) {
      return rule.meta;
    }
  }
  return DEFAULT_META;
}

