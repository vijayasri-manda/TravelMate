-- ============================================================================
-- TravelMate Phase 7 — Migration 010: Expense Categories, Ownership Lock &
-- Receipt Deletion Policy Update
-- ============================================================================

-- 1. Expand expense category check constraint while keeping Phase 2 compatibility
ALTER TABLE public.expenses
  DROP CONSTRAINT IF EXISTS expenses_category_chk;

ALTER TABLE public.expenses
  ADD CONSTRAINT expenses_category_chk CHECK (
    category IN (
      'Transportation',
      'Accommodation',
      'Food and Dining',
      'Shopping',
      'Activities and Entertainment',
      'Attraction Tickets',
      'Fuel',
      'Medical and Emergency',
      'Miscellaneous',
      'Food',
      'Activities',
      'Tickets'
    )
  );

-- 2. Prevent expense ownership or trip reassignment on UPDATE
CREATE OR REPLACE FUNCTION public.prevent_expense_reassignment()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.user_id IS DISTINCT FROM OLD.user_id THEN
    RAISE EXCEPTION 'Expense ownership (user_id) cannot be reassigned.';
  END IF;
  IF NEW.trip_id IS DISTINCT FROM OLD.trip_id THEN
    RAISE EXCEPTION 'Expense trip_id cannot be reassigned.';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_expenses_prevent_reassignment ON public.expenses;
CREATE TRIGGER trg_expenses_prevent_reassignment
  BEFORE UPDATE ON public.expenses
  FOR EACH ROW EXECUTE FUNCTION public.prevent_expense_reassignment();

-- 3. Allow trip owners to delete receipt objects belonging to their trips
DROP POLICY IF EXISTS "Users can delete their own receipts" ON storage.objects;
CREATE POLICY "Users or trip owners can delete trip receipts"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'receipts'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.is_trip_owner(((storage.foldername(name))[2])::uuid, auth.uid())
    )
  );

