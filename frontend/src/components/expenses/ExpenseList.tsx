import { ChevronLeft, ChevronRight, Plus, Wallet } from "lucide-react";
import { Link } from "react-router-dom";
import { EmptyState } from "@/components/common/EmptyState";
import { ExpenseCard } from "@/components/expenses/ExpenseCard";
import { Button } from "@/components/ui/button";
import type { ExpenseWithAuthor } from "@/types/expense";

interface ExpenseListProps {
  expenses: ExpenseWithAuthor[];
  totalFilteredCount: number;
  page: number;
  pageSize: number;
  tripId: string;
  currentUserId: string | undefined;
  isTripOwner: boolean;
  canAddExpense: boolean;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
  onPageChange: (nextPage: number) => void;
  onViewReceipt: (expense: ExpenseWithAuthor) => void;
  onDelete: (expense: ExpenseWithAuthor) => void;
}

export function ExpenseList({
  expenses,
  totalFilteredCount,
  page,
  pageSize,
  tripId,
  currentUserId,
  isTripOwner,
  canAddExpense,
  hasActiveFilters,
  onClearFilters,
  onPageChange,
  onViewReceipt,
  onDelete,
}: ExpenseListProps) {
  if (totalFilteredCount === 0) {
    return (
      <EmptyState
        icon={Wallet}
        title={
          hasActiveFilters
            ? "No expenses match your filters"
            : "No expenses recorded yet"
        }
        description={
          hasActiveFilters
            ? "Try clearing your search or widening your date/category filters."
            : "Start logging transportation, hotel, dining, or ticket expenses to track your budget."
        }
        action={
          hasActiveFilters ? (
            <Button type="button" variant="outline" onClick={onClearFilters}>
              Clear Filters
            </Button>
          ) : canAddExpense ? (
            <Button variant="accent" asChild>
              <Link to={`/trips/${tripId}/budget/add`}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add First Expense
              </Link>
            </Button>
          ) : undefined
        }
      />
    );
  }

  const totalPages = Math.max(1, Math.ceil(totalFilteredCount / pageSize));

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {expenses.map((expense) => {
          const canModify =
            isTripOwner ||
            (Boolean(currentUserId) && expense.user_id === currentUserId);

          return (
            <ExpenseCard
              key={expense.id}
              expense={expense}
              tripId={tripId}
              canModify={canModify}
              onViewReceipt={onViewReceipt}
              onDelete={onDelete}
            />
          );
        })}
      </div>

      {totalFilteredCount > pageSize && (
        <div className="flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
          <span>
            Page {page} of {totalPages} ({totalFilteredCount} expenses)
          </span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Previous
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
            >
              Next
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

