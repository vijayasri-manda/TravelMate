import type { PasswordStrengthResult } from "@/types/auth";

export function evaluatePasswordStrength(
  password: string
): PasswordStrengthResult {
  const checks = {
    minLength: password.length >= 8,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };

  const passed = [
    checks.minLength,
    checks.hasUppercase && checks.hasLowercase,
    checks.hasNumber,
    checks.hasSpecial,
  ].filter(Boolean).length;

  const score = Math.min(4, passed) as PasswordStrengthResult["score"];

  const labels: Record<PasswordStrengthResult["score"], PasswordStrengthResult["label"]> = {
    0: "Very Weak",
    1: "Weak",
    2: "Fair",
    3: "Strong",
    4: "Very Strong",
  };

  return {
    score,
    label: labels[score],
    checks,
  };
}

