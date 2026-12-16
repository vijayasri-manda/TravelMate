import { Calendar, Edit3, Trash2 } from "lucide-react";
import { StarRating } from "@/components/reviews/StarRating";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { ReviewWithAuthor } from "@/types/review";
import { formatTripDate } from "@/utils/tripHelpers";

interface ReviewCardProps {
  review: ReviewWithAuthor;
  isOwnReview: boolean;
  onEdit: (review: ReviewWithAuthor) => void;
  onDelete: (review: ReviewWithAuthor) => void;
}

export function ReviewCard({
  review,
  isOwnReview,
  onEdit,
  onDelete,
}: ReviewCardProps) {
  const initials = review.author.full_name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <Card>
      <CardContent className="space-y-3 p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/15 text-xs font-bold text-primary">
              {review.author.avatar_url ? (
                <img
                  src={review.author.avatar_url}
                  alt={review.author.full_name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>{initials}</span>
              )}
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                {review.author.full_name}
                {review.author.username && (
                  <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                    @{review.author.username}
                  </span>
                )}
              </p>
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span>{formatTripDate(review.created_at.slice(0, 10))}</span>
                {review.visit_date && (
                  <span className="inline-flex items-center gap-1">
                    &bull;
                    <Calendar className="h-3 w-3" aria-hidden="true" />
                    Visited {formatTripDate(review.visit_date)}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <StarRating value={review.rating} readOnly size="sm" />
            {isOwnReview && (
              <>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8"
                  aria-label="Edit your review"
                  onClick={() => onEdit(review)}
                >
                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8 text-destructive hover:text-destructive"
                  aria-label="Delete your review"
                  onClick={() => onDelete(review)}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </>
            )}
          </div>
        </div>

        {review.title && (
          <h4 className="font-display text-base font-bold text-foreground">
            {review.title}
          </h4>
        )}

        {review.review_text && (
          <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
            {review.review_text}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

