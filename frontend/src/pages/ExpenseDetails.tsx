import {
  ArrowLeft,
  Calendar,
  Edit3,
  Paperclip,
  ShieldAlert,
  Trash2,
  User,
} from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { ReceiptPreviewModal } from "@/components/expenses/ReceiptPreviewModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { useExpenseDetails, useExpenses } from "@/hooks/useExpenses";
import { useTripDetails } from "@/hooks/useTripDetails";
import { formatMoney } from "@/utils/currencyHelpers";
import { mapAuthError } from "@/utils/errorMapper";
import { formatTripDate } from "@/utils/tripHelpers";

export function ExpenseDetailsPage() {
  const { id: tripId, expenseId } = useParams<{
    id: string;
    expenseId: string;
  }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const {
    trip,
    isLoading: tripLoading,
    error: tripError,
    refetch: refetchTrip,
  } = useTripDetails(tripId);
  const expenseQuery = useExpenseDetails(expenseId);
  const { deleteExpense, isDeletingExpense } = useExpenses(tripId);

  const [receiptOpen, setReceiptOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  if (tripLoading || expenseQuery.isLoading) {
    return (
      <div className="container py-16">
        <LoadingSpinner label="Loading expense details..." />
      </div>
    );
  }

  if (tripError || expenseQuery.error) {
    const err = tripError ?? expenseQuery.error;
    return (
      <div className="container py-12">
        <ErrorState
          title="Unable to load expense"
          message={mapAuthError(err)}
          onRetry={() => {
            void refetchTrip();
            void expenseQuery.refetch();
          }}
        />
      </div>
    );
  }

  const expense = expenseQuery.data;
  if (!trip || !expense || expense.trip_id !== trip.id) {
    return (
      <div className="container py-16">
        <EmptyState
          icon={ShieldAlert}
          title="Expense not found"
          description="This expense does not exist or access is restricted."
          action={
            <Button asChild>
              <Link to={trip ? `/trips/${trip.id}/budget` : "/my-trips"}>
                Back to Budget
              </Link>
            </Button>
          }
        />
      </div>
    );
  }

  const canModify =
    trip.userRole === "owner" ||
    (Boolean(user?.id) && expense.user_id === user?.id);

  const handleConfirmDelete = async () => {
    setDeleteError(null);
    try {
      await deleteExpense({
        expenseId: expense.id,
        receiptPath: expense.receipt_url,
      });
      navigate(`/trips/${trip.id}/budget`, {
        replace: true,
        state: { message: "Expense deleted successfully." },
      });
    } catch (err) {
      setDeleteError(mapAuthError(err));
      setDeleteOpen(false);
    }
  };

  return (
    <div className="container py-10 md:py-12">
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button variant="ghost" size="sm" asChild>
            <Link to={`/trips/${trip.id}/budget`}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Travel Budget
            </Link>
          </Button>

          {canModify && (
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" asChild>
                <Link to={`/trips/${trip.id}/budget/expenses/${expense.id}/edit`}>
                  <Edit3 className="h-4 w-4" aria-hidden="true" />
                  Edit
                </Link>
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Delete
              </Button>
            </div>
          )}
        </div>

        <ErrorMessage message={deleteError} />

        <Card>
          <CardHeader className="space-y-2 border-b border-border/70">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="secondary">{expense.category}</Badge>
              <span className="font-display text-2xl font-extrabold text-foreground">
                {formatMoney(expense.amount, expense.currency)}
              </span>
            </div>
            <CardTitle className="text-2xl">
              {expense.description || expense.category}
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4 pt-5 text-sm">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-2.5 text-muted-foreground">
                <Calendar className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>
                  Expense Date:{" "}
                  <strong className="text-foreground">
                    {formatTripDate(expense.expense_date)}
                  </strong>
                </span>
              </div>

              <div className="flex items-center gap-2.5 text-muted-foreground">
                <User className="h-4 w-4 text-secondary" aria-hidden="true" />
                <span>
                  Recorded by:{" "}
                  <strong className="text-foreground">
                    {expense.author.full_name}
                  </strong>
                </span>
              </div>
            </div>

            <div className="border-t border-border/70 pt-4">
              {expense.receipt_url ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setReceiptOpen(true)}
                >
                  <Paperclip className="h-4 w-4 text-secondary" aria-hidden="true" />
                  View Private Receipt
                </Button>
              ) : (
                <p className="text-xs text-muted-foreground">
                  No receipt was attached to this expense.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <ReceiptPreviewModal
        receiptPath={receiptOpen ? expense.receipt_url : null}
        title={`Receipt: ${expense.description || expense.category}`}
        onClose={() => setReceiptOpen(false)}
      />

      <ConfirmDialog
        open={deleteOpen}
        variant="destructive"
        title="Delete this expense?"
        description="Deleting this expense will remove it from your trip totals and delete any attached private receipt."
        confirmLabel="Delete Expense"
        isPending={isDeletingExpense}
        onCancel={() => setDeleteOpen(false)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}

