import { RotateCcw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ExpenseCategory } from "@/types/database.types";
import {
  PRIMARY_EXPENSE_CATEGORIES,
  type ExpenseFiltersState,
  type ExpenseSortBy,
} from "@/types/expense";

interface ExpenseFiltersProps {
  filters: ExpenseFiltersState;
  availableCategories: string[];
  onChange: (patch: Partial<ExpenseFiltersState>) => void;
  onClear: () => void;
}

export function ExpenseFilters({
  filters,
  availableCategories,
  onChange,
  onClear,
}: ExpenseFiltersProps) {
  const categoryOptions = Array.from(
    new Set([...PRIMARY_EXPENSE_CATEGORIES, ...availableCategories])
  );

  const hasFilters =
    filters.search !== "" ||
    filters.category !== "" ||
    filters.dateFrom !== "" ||
    filters.dateTo !== "";

  return (
    <div className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-soft">
      <div className="grid gap-3 md:grid-cols-12">
        <div className="relative md:col-span-4">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={filters.search}
            onChange={(e) => onChange({ search: e.target.value })}
            placeholder="Search description or category..."
            aria-label="Search expenses"
            className="pl-9"
          />
        </div>

        <div className="md:col-span-3">
          <select
            aria-label="Filter by expense category"
            value={filters.category}
            onChange={(e) =>
              onChange({ category: e.target.value as ExpenseCategory | "" })
            }
            className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">All Categories</option>
            {categoryOptions.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <Input
            type="date"
            aria-label="Filter from date"
            value={filters.dateFrom}
            onChange={(e) => onChange({ dateFrom: e.target.value })}
          />
        </div>

        <div className="md:col-span-2">
          <Input
            type="date"
            aria-label="Filter to date"
            value={filters.dateTo}
            onChange={(e) => onChange({ dateTo: e.target.value })}
          />
        </div>

        <div className="md:col-span-1">
          {hasFilters && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onClear}
              aria-label="Clear expense filters"
              title="Clear filters"
              className="w-full"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end gap-2">
        <label
          htmlFor="sort-expenses"
          className="text-xs font-medium text-muted-foreground"
        >
          Sort by
        </label>
        <select
          id="sort-expenses"
          value={filters.sortBy}
          onChange={(e) =>
            onChange({ sortBy: e.target.value as ExpenseSortBy })
          }
          className="h-9 rounded-lg border border-input bg-background px-3 text-xs font-medium"
        >
          <option value="date_desc">Newest First</option>
          <option value="date_asc">Oldest First</option>
          <option value="amount_desc">Amount: High to Low</option>
          <option value="amount_asc">Amount: Low to High</option>
        </select>
      </div>
    </div>
  );
}

