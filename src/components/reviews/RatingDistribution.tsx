import { Star } from "lucide-react";
import { StarRating } from "@/components/reviews/StarRating";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DestinationRatingStats } from "@/types/review";

interface RatingDistributionProps {
  stats: DestinationRatingStats;
}

export function RatingDistribution({ stats }: RatingDistributionProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Rating Breakdown</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="text-center">
            <p className="font-display text-4xl font-extrabold text-foreground">
              {stats.totalReviews > 0 ? stats.averageRating.toFixed(1) : "0.0"}
            </p>
            <p className="text-xs text-muted-foreground">
              {stats.totalReviews} review{stats.totalReviews === 1 ? "" : "s"}
            </p>
          </div>
          <StarRating value={Math.round(stats.averageRating)} readOnly size="md" />
        </div>

        <div className="space-y-2 text-xs">
          {stats.distribution.map((row) => (
            <div key={row.stars} className="flex items-center gap-2.5">
              <span className="inline-flex w-10 shrink-0 items-center gap-1 font-medium">
                {row.stars}
                <Star
                  className="h-3 w-3 fill-warning text-warning"
                  aria-hidden="true"
                />
              </span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-warning transition-all"
                  style={{ width: `${row.percentage}%` }}
                />
              </div>
              <span className="w-16 shrink-0 text-right text-muted-foreground">
                {row.count} ({row.percentage}%)
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

