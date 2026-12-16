import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { PublicOnlyRoute } from "@/components/auth/PublicOnlyRoute";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { AppLayout } from "@/components/layout/AppLayout";
import { DashboardPage } from "@/pages/Dashboard";
import { ExploreDestinationsPage } from "@/pages/ExploreDestinations";
import { ForgotPasswordPage } from "@/pages/ForgotPassword";
import { LandingPage } from "@/pages/LandingPage";
import { LoginPage } from "@/pages/Login";
import { MyTripsPage } from "@/pages/MyTrips";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { ProfilePage } from "@/pages/Profile";
import { SignupPage } from "@/pages/Signup";
import { VerifyEmailPage } from "@/pages/VerifyEmail";

// Route-based lazy chunks for heavy map, chart, drag-and-drop, and rich editor pages
const AddExpensePage = lazy(() =>
  import("@/pages/AddExpense").then((m) => ({ default: m.AddExpensePage }))
);
const BudgetIndexPage = lazy(() =>
  import("@/pages/BudgetIndex").then((m) => ({ default: m.BudgetIndexPage }))
);
const CreateJournalPage = lazy(() =>
  import("@/pages/CreateJournal").then((m) => ({ default: m.CreateJournalPage }))
);
const CreateTripPage = lazy(() =>
  import("@/pages/CreateTrip").then((m) => ({ default: m.CreateTripPage }))
);
const DestinationDetailsPage = lazy(() =>
  import("@/pages/DestinationDetails").then((m) => ({
    default: m.DestinationDetailsPage,
  }))
);
const DestinationReviewsPage = lazy(() =>
  import("@/pages/DestinationReviews").then((m) => ({
    default: m.DestinationReviewsPage,
  }))
);
const EditExpensePage = lazy(() =>
  import("@/pages/EditExpense").then((m) => ({ default: m.EditExpensePage }))
);
const EditJournalPage = lazy(() =>
  import("@/pages/EditJournal").then((m) => ({ default: m.EditJournalPage }))
);
const EditProfilePage = lazy(() =>
  import("@/pages/EditProfile").then((m) => ({ default: m.EditProfilePage }))
);
const EditTripPage = lazy(() =>
  import("@/pages/EditTrip").then((m) => ({ default: m.EditTripPage }))
);
const ExpenseDetailsPage = lazy(() =>
  import("@/pages/ExpenseDetails").then((m) => ({
    default: m.ExpenseDetailsPage,
  }))
);
const ExploreMapPage = lazy(() =>
  import("@/pages/ExploreMap").then((m) => ({ default: m.ExploreMapPage }))
);
const FavoritesPage = lazy(() =>
  import("@/pages/Favorites").then((m) => ({ default: m.FavoritesPage }))
);
const ItineraryIndexPage = lazy(() =>
  import("@/pages/ItineraryIndex").then((m) => ({
    default: m.ItineraryIndexPage,
  }))
);
const ItineraryMapPage = lazy(() =>
  import("@/pages/ItineraryMap").then((m) => ({ default: m.ItineraryMapPage }))
);
const JournalDetailsPage = lazy(() =>
  import("@/pages/JournalDetails").then((m) => ({
    default: m.JournalDetailsPage,
  }))
);
const LegalNoticePage = lazy(() =>
  import("@/pages/LegalNoticePage").then((m) => ({ default: m.LegalNoticePage }))
);
const PhotoGalleryPage = lazy(() =>
  import("@/pages/PhotoGallery").then((m) => ({ default: m.PhotoGalleryPage }))
);
const ResetPasswordPage = lazy(() =>
  import("@/pages/ResetPassword").then((m) => ({
    default: m.ResetPasswordPage,
  }))
);
const SettingsPage = lazy(() =>
  import("@/pages/Settings").then((m) => ({ default: m.SettingsPage }))
);
const TravelJournalPage = lazy(() =>
  import("@/pages/TravelJournal").then((m) => ({
    default: m.TravelJournalPage,
  }))
);
const TripBudgetPage = lazy(() =>
  import("@/pages/TripBudget").then((m) => ({ default: m.TripBudgetPage }))
);
const TripDetailsPage = lazy(() =>
  import("@/pages/TripDetails").then((m) => ({ default: m.TripDetailsPage }))
);
const TripItineraryPage = lazy(() =>
  import("@/pages/TripItinerary").then((m) => ({
    default: m.TripItineraryPage,
  }))
);
const TripMapPage = lazy(() =>
  import("@/pages/TripMap").then((m) => ({ default: m.TripMapPage }))
);

function RouteFallback() {
  return (
    <div className="container py-16">
      <LoadingSpinner label="Loading page..." />
    </div>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route element={<AppLayout />}>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/explore" element={<ExploreDestinationsPage />} />
          <Route path="/explore/map" element={<ExploreMapPage />} />
          <Route path="/destinations/:id" element={<DestinationDetailsPage />} />
          <Route
            path="/destinations/:id/reviews"
            element={<DestinationReviewsPage />}
          />
          <Route path="/journal/:id" element={<JournalDetailsPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route
            path="/terms"
            element={<LegalNoticePage title="Terms of Service" />}
          />
          <Route
            path="/privacy"
            element={<LegalNoticePage title="Privacy Policy" />}
          />

          {/* Guest-only Auth Routes (redirect verified users to dashboard) */}
          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/register" element={<SignupPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          </Route>

          {/* Protected Routes (require authenticated + verified session) */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/profile/edit" element={<EditProfilePage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/my-trips" element={<MyTripsPage />} />
            <Route path="/trips" element={<MyTripsPage />} />
            <Route path="/trips/create" element={<CreateTripPage />} />
            <Route path="/trips/:id" element={<TripDetailsPage />} />
            <Route path="/trips/:id/edit" element={<EditTripPage />} />
            <Route path="/trips/:id/itinerary" element={<TripItineraryPage />} />
            <Route
              path="/trips/:id/itinerary/map"
              element={<ItineraryMapPage />}
            />
            <Route path="/trips/:id/map" element={<TripMapPage />} />
            <Route path="/itinerary" element={<ItineraryIndexPage />} />
            <Route path="/trips/:id/budget" element={<TripBudgetPage />} />
            <Route path="/trips/:id/budget/add" element={<AddExpensePage />} />
            <Route
              path="/trips/:id/budget/expenses/:expenseId"
              element={<ExpenseDetailsPage />}
            />
            <Route
              path="/trips/:id/budget/expenses/:expenseId/edit"
              element={<EditExpensePage />}
            />
            <Route path="/budget" element={<BudgetIndexPage />} />
            <Route path="/favorites" element={<FavoritesPage />} />
            <Route path="/favourites" element={<FavoritesPage />} />
            <Route path="/journal" element={<TravelJournalPage />} />
            <Route path="/journal/create" element={<CreateJournalPage />} />
            <Route path="/journal/gallery" element={<PhotoGalleryPage />} />
            <Route path="/journal/:id/edit" element={<EditJournalPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
