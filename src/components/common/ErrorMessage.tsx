import { AlertCircle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatusBannerProps {
  message: string | null | undefined;
  variant?: "error" | "success" | "info";
  className?: string;
}

export function ErrorMessage({
  message,
  variant = "error",
  className,
}: StatusBannerProps) {
  if (!message) return null;

  const styles = {
    error:
      "border-destructive/30 bg-destructive/10 text-destructive",
    success:
      "border-success/30 bg-success/10 text-success",
    info:
      "border-primary/30 bg-primary/10 text-primary",
  }[variant];

  const Icon = variant === "success" ? CheckCircle2 : AlertCircle;

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm",
        styles,
        className
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}

