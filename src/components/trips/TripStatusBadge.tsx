import { Badge } from "@/components/ui/badge";
import type { EffectiveTripStatus } from "@/types/trip";
import { TRIP_STATUS_LABELS } from "@/utils/tripHelpers";

interface TripStatusBadgeProps {
  status: EffectiveTripStatus;
}

export function TripStatusBadge({ status }: TripStatusBadgeProps) {
  const variantMap: Record<
    EffectiveTripStatus,
    "default" | "secondary" | "success" | "destructive"
  > = {
    upcoming: "default",
    ongoing: "secondary",
    completed: "success",
    cancelled: "destructive",
  };

  return <Badge variant={variantMap[status]}>{TRIP_STATUS_LABELS[status]}</Badge>;
}

