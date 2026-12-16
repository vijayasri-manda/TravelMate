import { Calendar, Globe, Lock, MapPin, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { JournalEntryWithRelations } from "@/types/journal";
import { formatTripDate } from "@/utils/tripHelpers";

interface JournalCardProps {
  entry: JournalEntryWithRelations;
  coverUrl?: string | null;
}

export function JournalCard({ entry, coverUrl }: JournalCardProps) {
  const VisIcon =
    entry.visibility === "public"
      ? Globe
      : entry.visibility === "trip_members"
        ? Users
        : Lock;

  const previewText = entry.content
    .replace(/[#*_`[\]()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return (
    <Card className="group flex h-full flex-col overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-elevated">
      {(coverUrl || entry.destination?.image_url) && (
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-muted">
          <img
            src={coverUrl || entry.destination?.image_url}
            alt={entry.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute left-3 top-3 flex gap-1.5">
            <Badge
              variant={entry.status === "published" ? "success" : "warning"}
            >
              {entry.status === "published" ? "Published" : "Draft"}
            </Badge>
            <Badge
              variant="outline"
              className="bg-background/90 backdrop-blur-sm"
            >
              <VisIcon className="h-3 w-3" aria-hidden="true" />
              {entry.visibility.replace("_", " ")}
            </Badge>
          </div>
        </div>
      )}

      <CardContent className="flex flex-1 flex-col justify-between gap-3 p-5">
        <div className="space-y-2">
          {!coverUrl && !entry.destination?.image_url && (
            <div className="flex flex-wrap gap-1.5">
              <Badge
                variant={entry.status === "published" ? "success" : "warning"}
              >
                {entry.status === "published" ? "Published" : "Draft"}
              </Badge>
              <Badge variant="outline">
                <VisIcon className="h-3 w-3" aria-hidden="true" />
                {entry.visibility.replace("_", " ")}
              </Badge>
            </div>
          )}

          <h3 className="line-clamp-1 font-display text-lg font-bold">
            <Link to={`/journal/${entry.id}`} className="hover:text-primary">
              {entry.title}
            </Link>
          </h3>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              {formatTripDate(entry.entry_date)}
            </span>
            {(entry.destination || entry.location_name) && (
              <span className="inline-flex items-center gap-1 truncate">
                <MapPin
                  className="h-3.5 w-3.5 shrink-0 text-secondary"
                  aria-hidden="true"
                />
                <span className="truncate">
                  {entry.location_name || entry.destination?.name}
                </span>
              </span>
            )}
          </div>

          <p className="line-clamp-3 text-sm text-muted-foreground">
            {previewText || "Draft story in progress..."}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3 text-xs">
          <div className="flex flex-wrap gap-1">
            {entry.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="secondary" className="text-[10px]">
                {tag}
              </Badge>
            ))}
          </div>
          <Link
            to={`/journal/${entry.id}`}
            className="font-semibold text-primary hover:underline"
          >
            Read Story &rarr;
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

