import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Send } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { StarRating } from "@/components/reviews/StarRating";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  reviewFormSchema,
  type ReviewFormValues,
} from "@/schemas/reviewSchemas";
import type { ReviewUpsertInput, ReviewWithAuthor } from "@/types/review";
import { mapAuthError } from "@/utils/errorMapper";

interface ReviewFormProps {
  mode: "create" | "edit";
  initialReview?: ReviewWithAuthor | null;
  onSubmitReview: (input: ReviewUpsertInput) => Promise<void>;
  onCancel?: () => void;
}

export function ReviewForm({
  mode,
  initialReview,
  onSubmitReview,
  onCancel,
}: ReviewFormProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewFormSchema),
    defaultValues: {
      title: initialReview?.title ?? "",
      rating: initialReview?.rating ?? 5,
      review_text: initialReview?.review_text ?? "",
      visit_date: initialReview?.visit_date ?? "",
    },
  });

  const currentRating = watch("rating");

  const onSubmit = async (values: ReviewFormValues) => {
    setSubmitError(null);
    try {
      await onSubmitReview({
        title: values.title || null,
        rating: values.rating,
        review_text: values.review_text,
        visit_date: values.visit_date || null,
      });
    } catch (err) {
      setSubmitError(mapAuthError(err));
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">
          {mode === "create" ? "Write a Review" : "Edit Your Review"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <ErrorMessage message={submitError} />

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Your Rating</label>
            <StarRating
              value={currentRating}
              onChange={(next) =>
                setValue("rating", next, { shouldValidate: true })
              }
              size="lg"
              showDescription
            />
            {errors.rating && (
              <p className="text-xs text-destructive">{errors.rating.message}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="review-title" className="text-sm font-medium">
                Review Headline (Optional)
              </label>
              <Input
                id="review-title"
                placeholder="e.g. Unforgettable sunrise over the ruins"
                {...register("title")}
              />
              {errors.title && (
                <p className="text-xs text-destructive">
                  {errors.title.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="review-visit-date" className="text-sm font-medium">
                Visit Date (Optional)
              </label>
              <Input
                id="review-visit-date"
                type="date"
                {...register("visit_date")}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="review-text" className="text-sm font-medium">
              Your Review
            </label>
            <textarea
              id="review-text"
              rows={4}
              placeholder="Share what stood out, best times of day, local tips, and value for budget..."
              className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              {...register("review_text")}
            />
            {errors.review_text && (
              <p className="text-xs text-destructive">
                {errors.review_text.message}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5">
            {onCancel && (
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
            )}
            <Button type="submit" variant="accent" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Saving review...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  {mode === "create" ? "Submit Review" : "Update Review"}
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

