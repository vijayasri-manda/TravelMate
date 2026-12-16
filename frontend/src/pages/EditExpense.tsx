import { ArrowLeft, ShieldAlert } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { SectionHeader } from "@/components/common/SectionHeader";
import { ExpenseForm } from "@/components/expenses/ExpenseForm";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useExpenseDetails, useExpenses } from "@/hooks/useExpenses";
import { useTripDetails } from "@/hooks/useTripDetails";
import type { ExpenseUpsertInput } from "@/types/expense";
import { mapAuthError } from "@/utils/errorMapper";

export function EditExpensePage() {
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
  const { updateExpense } = useExpenses(tripId);

  if (tripLoading || expenseQuery.isLoading) {
    return (
      <div className="container py-16">
        <LoadingSpinner label="Loading expense editor..." />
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
          description="This expense record does not exist or is restricted."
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

  if (!canModify) {
    return (
      <div className="container py-16">
        <EmptyState
          icon={ShieldAlert}
          title="Permission required"
          description="Only the expense author or the trip owner can edit this expense."
          action={
            <Button asChild>
              <Link to={`/trips/${trip.id}/budget`}>Back to Budget</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const handleUpdate = async (
    input: ExpenseUpsertInput,
    receiptOptions: { newFile: File | null; removeExisting: boolean }
  ) => {
    await updateExpense({
      expenseId: expense.id,
      input,
      receiptOptions: {
        newFile: receiptOptions.newFile,
        removeExisting: receiptOptions.removeExisting,
        existingPath: expense.receipt_url,
      },
    });
    navigate(`/trips/${trip.id}/budget`, {
      replace: true,
      state: { message: "Expense updated successfully." },
    });
  };

  return (
    <div className="container py-10 md:py-12">
      <div className="mx-auto max-w-2xl space-y-6">
        <SectionHeader
          title="Edit Expense"
          description={`Updating expense record for ${trip.trip_name}.`}
          actions={
            <Button variant="outline" size="sm" asChild>
              <Link to={`/trips/${trip.id}/budget`}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to Budget
              </Link>
            </Button>
          }
        />

        <ExpenseForm
          mode="edit"
          defaultCurrency={trip.currency}
          initialExpense={expense}
          onSubmitExpense={handleUpdate}
          onCancel={() => navigate(`/trips/${trip.id}/budget`)}
        />
      </div>
    </div>
  );
}

