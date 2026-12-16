import { ArrowLeft, ShieldAlert } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { SectionHeader } from "@/components/common/SectionHeader";
import { ExpenseForm } from "@/components/expenses/ExpenseForm";
import { Button } from "@/components/ui/button";
import { useExpenses } from "@/hooks/useExpenses";
import { useTripDetails } from "@/hooks/useTripDetails";
import type { ExpenseUpsertInput } from "@/types/expense";
import { mapAuthError } from "@/utils/errorMapper";

export function AddExpensePage() {
  const { id: tripId } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { trip, isLoading, error, refetch } = useTripDetails(tripId);
  const { createExpense } = useExpenses(tripId);

  if (isLoading) {
    return (
      <div className="container py-16">
        <LoadingSpinner label="Loading trip budget context..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-12">
        <ErrorState
          title="Unable to load trip"
          message={mapAuthError(error)}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="container py-16">
        <EmptyState
          icon={ShieldAlert}
          title="Trip not found"
          description="You do not have access to record expenses for this trip."
          action={
            <Button asChild>
              <Link to="/my-trips">Back to My Trips</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const canEdit = trip.userRole === "owner" || trip.userRole === "editor";
  if (!canEdit) {
    return (
      <div className="container py-16">
        <EmptyState
          icon={ShieldAlert}
          title="Read-only viewer access"
          description="Only the trip owner and editors can record new expenses."
          action={
            <Button asChild>
              <Link to={`/trips/${trip.id}/budget`}>Back to Trip Budget</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const handleSave = async (
    input: ExpenseUpsertInput,
    receiptOptions: { newFile: File | null }
  ) => {
    await createExpense({
      input,
      receiptFile: receiptOptions.newFile,
    });
    navigate(`/trips/${trip.id}/budget`, {
      replace: true,
      state: { message: "Expense recorded successfully." },
    });
  };

  return (
    <div className="container py-10 md:py-12">
      <div className="mx-auto max-w-2xl space-y-6">
        <SectionHeader
          title="Add Trip Expense"
          description={`Recording actual spending for ${trip.trip_name}.`}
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
          mode="create"
          defaultCurrency={trip.currency}
          onSubmitExpense={handleSave}
          onCancel={() => navigate(`/trips/${trip.id}/budget`)}
        />
      </div>
    </div>
  );
}

