import { ArrowLeft, LogIn, MessageSquare, Star } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { SectionHeader } from "@/components/common/SectionHeader";
import { RatingDistribution } from "@/components/reviews/RatingDistribution";
import { ReviewCard } from "@/components/reviews/ReviewCard";
import { ReviewForm } from "@/components/reviews/ReviewForm";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { useDestinationDetails } from "@/hooks/useDestinations";
import {
  useDestinationReviewsList,
  useReviewMutations,
} from "@/hooks/useReviews";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import type {
  ReviewSortOption,
  ReviewUpsertInput,
  ReviewWithAuthor,
} from "@/types/review";
import { mapAuthError } from "@/utils/errorMapper";

export function DestinationReviewsPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const configured = isSupabaseConfigured();
  const { user, isAuthenticated, isEmailVerified } = useAuth();

  const [sortBy, setSortBy] = useState<ReviewSortOption>("newest");
  const [editingReview, setEditingReview] = useState<ReviewWithAuthor | null>(
    null
  );
  const [reviewToDelete, setReviewToDelete] = useState<ReviewWithAuthor | null>(
    null
  );
  const [actionError, setActionError] = useState<string | null>(null);

  const destinationQuery = useDestinationDetails(id);
  const { reviews, stats, isLoading, error, refetch } =
    useDestinationReviewsList(id, sortBy);
  const { createReview, updateReview, deleteReview, isDeletingReview } =
    useReviewMutations(id);

  const ownReview = useMemo(
    () => (user ? reviews.find((r) => r.user_id === user.id) ?? null : null),
    [reviews, user]
  );

  const handleCreateReview = async (input: ReviewUpsertInput) => {
    setActionError(null);
    await createReview(input);
  };

  const handleUpdateReview = async (input: ReviewUpsertInput) => {
    if (!editingReview) return;
    setActionError(null);
    await updateReview({ reviewId: editingReview.id, input });
    setEditingReview(null);
  };

  const handleConfirmDelete = async () => {
    if (!reviewToDelete) return;
    setActionError(null);
    try {
      await deleteReview(reviewToDelete.id);
      if (editingReview?.id === reviewToDelete.id) {
        setEditingReview(null);
      }
      setReviewToDelete(null);
    } catch (err) {
      setActionError(mapAuthError(err));
    }
  };

  if (!configured) {
    return (
      <div className="container py-12">
        <ErrorMessage message="Supabase environment variables are missing." />
      </div>
    );
  }

  if (destinationQuery.isLoading) {
    return (
      <div className="container py-16">
        <LoadingSpinner label="Loading destination reviews..." />
      </div>
    );
  }

  const destination = destinationQuery.data;

  if (destinationQuery.isError || !destination) {
    return (
      <div className="container py-12">
        <ErrorState
          title="Destination not found"
          message={
            destinationQuery.error
              ? mapAuthError(destinationQuery.error)
              : "The requested destination could not be found."
          }
          onRetry={() => void destinationQuery.refetch()}
        />
      </div>
    );
  }

  return (
    <div className="container space-y-8 py-10">
      <div className="space-y-3">
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link to={`/destinations/${destination.id}`}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to {destination.name}
          </Link>
        </Button>

        <SectionHeader
          title={`Reviews for ${destination.name}`}
          description={`Located in ${destination.city}, ${destination.country}. Read verified traveller feedback, explore rating breakdowns, and share your own experience.`}
        />
      </div>

      <ErrorMessage message={actionError} />

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Sidebar: Rating Breakdown + Write/Edit Form */}
        <div className="space-y-6 lg:col-span-5">
          <RatingDistribution stats={stats} />

          {!isAuthenticated || !user ? (
            <Card>
              <CardContent className="space-y-3 p-6">
                <div className="flex items-center gap-2 font-display text-base font-bold">
                  <Star className="h-4 w-4 text-warning" aria-hidden="true" />
                  Share Your Experience
                </div>
                <p className="text-sm text-muted-foreground">
                  Sign in with your verified TravelMate account to rate{" "}
                  {destination.name} and write a review.
                </p>
                <Button asChild className="w-full">
                  <Link to="/login" state={{ from: location }}>
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    Sign In to Write a Review
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ) : !isEmailVerified ? (
            <Card>
              <CardContent className="space-y-3 p-6">
                <p className="text-sm text-muted-foreground">
                  Please verify your email address before submitting destination
                  reviews.
                </p>
                <Button asChild variant="outline" className="w-full">
                  <Link
                    to="/verify-email"
                    state={{ email: user.email, from: location }}
                  >
                    Verify Email
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ) : editingReview ? (
            <ReviewForm
              key={editingReview.id}
              mode="edit"
              initialReview={editingReview}
              onSubmitReview={handleUpdateReview}
              onCancel={() => setEditingReview(null)}
            />
          ) : ownReview ? (
            <Card>
              <CardContent className="space-y-3 p-6">
                <p className="font-display text-base font-bold">
                  You already reviewed {destination.name}
                </p>
                <p className="text-sm text-muted-foreground">
                  One review is allowed per traveller per destination. You can
                  update or remove your review anytime.
                </p>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingReview(ownReview)}
                  >
                    Edit Your Review
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => setReviewToDelete(ownReview)}
                  >
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <ReviewForm mode="create" onSubmitReview={handleCreateReview} />
          )}
        </div>

        {/* Right Column: Reviews List */}
        <div className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold">
              Traveller Reviews ({stats.totalReviews})
            </h2>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as ReviewSortOption)}
              aria-label="Sort reviews"
              className="flex h-9 rounded-xl border border-input bg-background px-3 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="newest">Newest first</option>
              <option value="rating_desc">Highest rated</option>
              <option value="rating_asc">Lowest rated</option>
            </select>
          </div>

          {isLoading ? (
            <LoadingSpinner label="Loading reviews..." />
          ) : error ? (
            <ErrorState
              title="Unable to load reviews"
              message={mapAuthError(error)}
              onRetry={() => void refetch()}
            />
          ) : reviews.length === 0 ? (
            <EmptyState
              icon={MessageSquare}
              title="No reviews yet"
              description={`Be the first traveller to rate and share tips for ${destination.name}.`}
            />
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => (
                <ReviewCard
                  key={review.id}
                  review={review}
                  isOwnReview={Boolean(user && review.user_id === user.id)}
                  onEdit={setEditingReview}
                  onDelete={setReviewToDelete}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(reviewToDelete)}
        title="Delete your review?"
        description="This permanently deletes your review and recalculates the destination rating."
        confirmLabel="Delete Review"
        isPending={isDeletingReview}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setReviewToDelete(null)}
      />
    </div>
  );
}
