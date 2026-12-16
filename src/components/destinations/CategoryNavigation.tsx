import { Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DESTINATION_CATEGORIES,
  type DestinationCategory,
} from "@/types/database.types";
import { CATEGORY_META } from "@/utils/destinationHelpers";

interface CategoryNavigationProps {
  selectedCategory: DestinationCategory | "";
  onSelectCategory: (category: DestinationCategory | "") => void;
}

export function CategoryNavigation({
  selectedCategory,
  onSelectCategory,
}: CategoryNavigationProps) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Browse by Category
        </h2>
        {selectedCategory && (
          <button
            type="button"
            onClick={() => onSelectCategory("")}
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            Clear category
          </button>
        )}
      </div>

      <div
        role="group"
        aria-label="Destination categories"
        className="flex flex-wrap gap-2"
      >
        <button
          type="button"
          onClick={() => onSelectCategory("")}
          aria-pressed={selectedCategory === ""}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-all",
            selectedCategory === ""
              ? "border-primary bg-primary text-primary-foreground shadow-sm"
              : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
          )}
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>All</span>
        </button>

        {DESTINATION_CATEGORIES.map((category) => {
          const meta = CATEGORY_META[category];
          const Icon = meta.icon;
          const isSelected = selectedCategory === category;

          return (
            <button
              key={category}
              type="button"
              onClick={() => onSelectCategory(isSelected ? "" : category)}
              aria-pressed={isSelected}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-all",
                isSelected
                  ? "border-primary bg-primary text-primary-foreground shadow-sm"
                  : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{meta.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

