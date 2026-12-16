import { Calendar, Edit3, Eye, Paperclip, Trash2, User } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { ExpenseWithAuthor } from "@/types/expense";
import { formatMoney } from "@/utils/currencyHelpers";
import { formatTripDate } from "@/utils/tripHelpers";

interface ExpenseCardProps {
  expense: ExpenseWithAuthor;
  tripId: string;
  canModify: boolean;
  onViewReceipt: (expense: ExpenseWithAuthor) => void;
  onDelete: (expense: ExpenseWithAuthor) => void;
}

export function ExpenseCard({
  expense,
  tripId,
  canModify,
  onViewReceipt,
  onDelete,
}: ExpenseCardProps) {
  return (
    <Card className="overflow-hidden">
      <CardContent className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{expense.category}</Badge>
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              {formatTripDate(expense.expense_date)}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <User className="h-3.5 w-3.5" aria-hidden="true" />
              {expense.author.full_name}
            </span>
          </div>

          <h4 className="truncate font-display text-base font-bold text-foreground">
            <Link
              to={`/trips/${tripId}/budget/expenses/${expense.id}`}
              className="hover:text-primary"
            >
              {expense.description || expense.category}
            </Link>
          </h4>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
          <div className="text-left sm:text-right">
            <p className="font-display text-lg font-bold text-foreground">
              {formatMoney(expense.amount, expense.currency)}
            </p>
            <p className="text-[11px] text-muted-foreground">{expense.currency}</p>
          </div>

          <div className="flex items-center gap-1">
            {expense.receipt_url && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => onViewReceipt(expense)}
              >
                <Paperclip className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                Receipt
              </Button>
            )}

            <Button
              variant="ghost"
              size="icon"
              aria-label={`View details for ${expense.description || expense.category}`}
              asChild
            >
              <Link to={`/trips/${tripId}/budget/expenses/${expense.id}`}>
                <Eye className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>

            {canModify && (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Edit ${expense.description || expense.category}`}
                  asChild
                >
                  <Link to={`/trips/${tripId}/budget/expenses/${expense.id}/edit`}>
                    <Edit3 className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Delete ${expense.description || expense.category}`}
                  onClick={() => onDelete(expense)}
                >
                  <Trash2
                    className="h-4 w-4 text-destructive"
                    aria-hidden="true"
                  />
                </Button>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

