import {
  Camera,
  CalendarClock,
  Compass,
  Heart,
  Home,
  LayoutDashboard,
  Luggage,
  UserCircle,
  Wallet,
} from "lucide-react";
import type { NavItem } from "@/types/navigation";

/**
 * Primary navigation items aligned with TravelMate's 8 core sections plus Dashboard.
 */
export const MAIN_NAV_ITEMS: NavItem[] = [
  { label: "Home", to: "/", icon: Home, phase: 1 },
  { label: "Explore", to: "/explore", icon: Compass, phase: 4 },
  { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard, requiresAuth: true, phase: 3 },
  { label: "My Trips", to: "/my-trips", icon: Luggage, requiresAuth: true, phase: 5 },
  { label: "Itinerary", to: "/itinerary", icon: CalendarClock, requiresAuth: true, phase: 6 },
  { label: "Budget", to: "/budget", icon: Wallet, requiresAuth: true, phase: 7 },
  { label: "Favourites", to: "/favourites", icon: Heart, requiresAuth: true, phase: 4 },
  { label: "Travel Journal", to: "/journal", icon: Camera, requiresAuth: true, phase: 9 },
  { label: "Profile", to: "/profile", icon: UserCircle, requiresAuth: true, phase: 3 },
];

