import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { getRatingDescription } from "@/utils/ratingHelpers";

interface StarRatingProps {
  value: number;
  onChange?: (next: number) => void;
  readOnly?: boolean;
  size?: "sm" | "md" | "lg";
  showDescription?: boolean;
}

export function StarRating({
  value,
  onChange,
  readOnly = false,
  size = "md",
  showDescription = false,
}: StarRatingProps) {
  const iconSize =
    size === "lg" ? "h-6 w-6" : size === "sm" ? "h-3.5 w-3.5" : "h-5 w-5";

  const description = getRatingDescription(value);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div
        role={readOnly ? "img" : "radiogroup"}
        aria-label={readOnly ? `Rated ${value} out of 5 stars` : "Star rating"}
        className="inline-flex items-center gap-1"
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= value;

          if (readOnly) {
            return (
              <Star
                key={star}
                className={cn(
                  iconSize,
                  filled
                    ? "fill-warning text-warning"
                    : "text-muted-foreground/40"
                )}
                aria-hidden="true"
              />
            );
          }

          return (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={value === star}
              aria-label={`${star} star${star === 1 ? "" : "s"} - ${getRatingDescription(star)}`}
              onClick={() => onChange?.(star)}
              className="rounded p-0.5 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Star
                className={cn(
                  iconSize,
                  filled
                    ? "fill-warning text-warning"
                    : "text-muted-foreground/40 hover:text-warning/70"
                )}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>

      {showDescription && description && (
        <span className="text-xs font-medium text-muted-foreground">
          {value}/5 &ndash; {description}
        </span>
      )}
    </div>
  );
}

