import { Check, Circle } from "lucide-react";
import { cn } from "@/lib/utils";
import { evaluatePasswordStrength } from "@/utils/passwordStrength";

interface PasswordStrengthMeterProps {
  password: string;
}

export function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
  if (!password) return null;

  const { score, label, checks } = evaluatePasswordStrength(password);

  const barColors: Record<number, string> = {
    0: "bg-destructive",
    1: "bg-destructive",
    2: "bg-warning",
    3: "bg-secondary",
    4: "bg-success",
  };

  const requirements = [
    { ok: checks.minLength, text: "At least 8 characters" },
    { ok: checks.hasUppercase && checks.hasLowercase, text: "Uppercase & lowercase letters" },
    { ok: checks.hasNumber, text: "At least one number" },
    { ok: checks.hasSpecial, text: "At least one special character" },
  ];

  return (
    <div className="space-y-2 rounded-lg border border-border bg-muted/40 p-3 text-xs">
      <div className="flex items-center justify-between">
        <span className="font-medium text-muted-foreground">Password strength</span>
        <span className="font-semibold text-foreground">{label}</span>
      </div>

      <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((segment) => (
          <div
            key={segment}
            className={cn(
              "h-1.5 rounded-full transition-colors",
              score >= segment ? barColors[score] : "bg-border"
            )}
          />
        ))}
      </div>

      <ul className="grid gap-1 pt-1 sm:grid-cols-2">
        {requirements.map((item) => (
          <li
            key={item.text}
            className={cn(
              "flex items-center gap-1.5",
              item.ok ? "text-success" : "text-muted-foreground"
            )}
          >
            {item.ok ? (
              <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <Circle className="h-3 w-3 shrink-0" aria-hidden="true" />
            )}
            <span>{item.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

