import { Calendar, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { TimelineYearGroup } from "@/types/journal";
import { formatTripDate } from "@/utils/tripHelpers";

interface JournalTimelineProps {
  timeline: TimelineYearGroup[];
}

export function JournalTimeline({ timeline }: JournalTimelineProps) {
  return (
    <div className="space-y-8">
      {timeline.map((yearGroup) => (
        <section key={yearGroup.year} className="space-y-4">
          <h2 className="font-display text-2xl font-extrabold text-primary">
            {yearGroup.year}
          </h2>

          <div className="space-y-5 border-l-2 border-border pl-5">
            {yearGroup.months.map((monthGroup) => (
              <div key={monthGroup.monthKey} className="space-y-2.5">
                <h3 className="font-display text-sm font-bold uppercase tracking-wide text-secondary">
                  {monthGroup.monthLabel}
                </h3>

                <div className="space-y-3">
                  {monthGroup.entries.map((entry) => (
                    <Card key={entry.id}>
                      <CardContent className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Link
                              to={`/journal/${entry.id}`}
                              className="font-display text-base font-bold hover:text-primary"
                            >
                              {entry.title}
                            </Link>
                            <Badge
                              variant={
                                entry.status === "published"
                                  ? "success"
                                  : "warning"
                              }
                            >
                              {entry.status}
                            </Badge>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                              {formatTripDate(entry.entry_date)}
                            </span>
                            {(entry.destination || entry.location_name) && (
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                                {entry.destination?.name || entry.location_name}
                              </span>
                            )}
                            {entry.trip && (
                              <span>Trip: {entry.trip.trip_name}</span>
                            )}
                          </div>
                        </div>

                        <Link
                          to={`/journal/${entry.id}`}
                          className="shrink-0 text-xs font-semibold text-primary hover:underline"
                        >
                          Open Memory &rarr;
                        </Link>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

