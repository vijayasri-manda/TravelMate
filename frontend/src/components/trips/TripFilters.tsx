import { LayoutGrid, List, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type {
  TripFiltersState,
  TripSortBy,
  TripStatusFilter,
} from "@/types/trip";

interface TripFiltersProps {
  filters: TripFiltersState;
  onChange: (patch: Partial<TripFiltersState>) => void;
}

const STATUS_TABS: { value: TripStatusFilter; label: string }[] = [
  { value: "all", label: "All Trips" },
  { value: "upcoming", label: "Upcoming" },
  { value: "ongoing", label: "Ongoing" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

export function TripFilters({ filters, onChange }: TripFiltersProps) {
  return (
    <div className="space-y-4">
      {/* Status Tabs */}
      <div
        role="tablist"
        aria-label="Filter trips by status"
        className="flex flex-wrap gap-2"
      >
        {STATUS_TABS.map((tab) => {
          const active = filters.status === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange({ status: tab.value })}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                active
                  ? "border-primary bg-primary text-primary-foreground shadow-sm"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Search, Sort & Layout Switch */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={filters.search}
            onChange={(e) => onChange({ search: e.target.value })}
            placeholder="Search trips by name, destination, or city..."
            aria-label="Search trips"
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Sort trips"
            value={filters.sortBy}
            onChange={(e) =>
              onChange({ sortBy: e.target.value as TripSortBy })
            }
            className="h-10 rounded-lg border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="created_desc">Recently Created</option>
            <option value="departure_asc">Departure: Soonest First</option>
            <option value="departure_desc">Departure: Latest First</option>
          </select>

          <div
            role="group"
            aria-label="Trip layout view"
            className="inline-flex rounded-lg border border-border bg-card p-1"
          >
            <button
              type="button"
              onClick={() => onChange({ viewMode: "grid" })}
              aria-label="Grid view"
              aria-pressed={filters.viewMode === "grid"}
              className={cn(
                "rounded-md p-1.5 transition-colors",
                filters.viewMode === "grid"
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onChange({ viewMode: "list" })}
              aria-label="List view"
              aria-pressed={filters.viewMode === "list"}
              className={cn(
                "rounded-md p-1.5 transition-colors",
                filters.viewMode === "list"
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <List className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

