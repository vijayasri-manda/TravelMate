import type { CurrencyTotalItem, ExpenseWithAuthor } from "@/types/expense";

export function getCurrencyFractionDigits(currency: string): number {
  return currency.toUpperCase() === "JPY" ? 0 : 2;
}

export function toCurrencyMinorUnits(
  amount: number | null | undefined,
  currency: string = "USD"
): number {
  const n = Number(amount ?? 0);
  if (!Number.isFinite(n)) return 0;
  const factor = getCurrencyFractionDigits(currency) === 0 ? 1 : 100;
  return Math.round((n + Number.EPSILON) * factor);
}

export function fromCurrencyMinorUnits(
  units: number,
  currency: string = "USD"
): number {
  const factor = getCurrencyFractionDigits(currency) === 0 ? 1 : 100;
  return Math.round(units) / factor;
}

export function formatMoney(
  amount: number | null | undefined,
  currency: string = "USD"
): string {
  const code = (currency || "USD").toUpperCase();
  const digits = getCurrencyFractionDigits(code);
  const rounded = fromCurrencyMinorUnits(
    toCurrencyMinorUnits(amount, code),
    code
  );

  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: code,
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(rounded);
  } catch {
    return `${code} ${rounded.toFixed(digits)}`;
  }
}

/**
 * Sums expenses separately per currency using integer minor units.
 * Never mixes or adds distinct currencies together.
 */
export function groupExpensesByCurrency(
  expenses: ExpenseWithAuthor[]
): CurrencyTotalItem[] {
  const bucket = new Map<string, number>();

  for (const exp of expenses) {
    const code = (exp.currency || "USD").toUpperCase();
    const prev = bucket.get(code) ?? 0;
    bucket.set(code, prev + toCurrencyMinorUnits(exp.amount, code));
  }

  return Array.from(bucket.entries())
    .map(([currency, units]) => ({
      currency,
      total: fromCurrencyMinorUnits(units, currency),
    }))
    .sort((a, b) => a.currency.localeCompare(b.currency));
}

