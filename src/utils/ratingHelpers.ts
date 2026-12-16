import type {
  DestinationRatingStats,
  RatingDistributionItem,
  ReviewWithAuthor,
} from "@/types/review";

export const RATING_DESCRIPTIONS: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: "Poor",
  2: "Below Average",
  3: "Average",
  4: "Very Good",
  5: "Excellent",
};

export function getRatingDescription(rating: number): string {
  if (rating >= 1 && rating <= 5) {
    return RATING_DESCRIPTIONS[rating as 1 | 2 | 3 | 4 | 5];
  }
  return "";
}

export function calculateDestinationRatingStats(
  reviews: ReviewWithAuthor[]
): DestinationRatingStats {
  const counts: Record<1 | 2 | 3 | 4 | 5, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };

  let sum = 0;
  for (const r of reviews) {
    if (r.rating >= 1 && r.rating <= 5) {
      counts[r.rating as 1 | 2 | 3 | 4 | 5] += 1;
      sum += r.rating;
    }
  }

  const totalReviews = reviews.length;
  const averageRating =
    totalReviews > 0 ? Math.round((sum / totalReviews) * 100) / 100 : 0;

  const starsOrder: (1 | 2 | 3 | 4 | 5)[] = [5, 4, 3, 2, 1];
  const distribution: RatingDistributionItem[] = starsOrder.map((stars) => ({
    stars,
    count: counts[stars],
    percentage:
      totalReviews > 0 ? Math.round((counts[stars] / totalReviews) * 100) : 0,
  }));

  return {
    averageRating,
    totalReviews,
    distribution,
  };
}

