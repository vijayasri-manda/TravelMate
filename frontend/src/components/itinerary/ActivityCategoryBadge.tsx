import { cn } from "@/lib/utils";
import type { ActivityCategory } from "@/types/database.types";
import { ACTIVITY_CATEGORY_STYLES } from "@/utils/itineraryHelpers";

interface ActivityCategoryBadgeProps {
  category: ActivityCategory;
  className?: string;
}

export function ActivityCategoryBadge({
  category,
  className,
}: ActivityCategoryBadgeProps) {
  const style =
    ACTIVITY_CATEGORY_STYLES[category] ?? ACTIVITY_CATEGORY_STYLES.Other;
  const Icon = style.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
        style.badgeClass,
        className
      )}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{style.label}</span>
    </span>
  );
}

