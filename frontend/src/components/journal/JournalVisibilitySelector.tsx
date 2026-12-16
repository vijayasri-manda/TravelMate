import { Globe, Lock, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import type { JournalStatus, JournalVisibility } from "@/types/database.types";

interface JournalVisibilitySelectorProps {
  value: JournalVisibility;
  status: JournalStatus;
  onChange: (next: JournalVisibility) => void;
}

const OPTIONS: {
  value: JournalVisibility;
  title: string;
  description: string;
  icon: typeof Lock;
}[] = [
  {
    value: "private",
    title: "Private",
    description: "Only you can view this memory.",
    icon: Lock,
  },
  {
    value: "trip_members",
    title: "Trip Members",
    description: "Authorized collaborators on the linked trip can read it.",
    icon: Users,
  },
  {
    value: "public",
    title: "Public",
    description: "Published for read-only sharing via link (no private trip data exposed).",
    icon: Globe,
  },
];

export function JournalVisibilitySelector({
  value,
  status,
  onChange,
}: JournalVisibilitySelectorProps) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium">Visibility</label>
      <div className="grid gap-2.5 sm:grid-cols-3">
        {OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const isSelected = value === opt.value;
          const disabledPublicDraft =
            opt.value === "public" && status === "draft";

          return (
            <button
              key={opt.value}
              type="button"
              disabled={disabledPublicDraft}
              onClick={() => onChange(opt.value)}
              aria-pressed={isSelected}
              className={cn(
                "flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition-colors",
                isSelected
                  ? "border-primary bg-primary/10 text-foreground"
                  : "border-border bg-card text-muted-foreground hover:text-foreground",
                disabledPublicDraft && "cursor-not-allowed opacity-50"
              )}
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <Icon className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>{opt.title}</span>
              </div>
              <span className="text-[11px] leading-snug">{opt.description}</span>
            </button>
          );
        })}
      </div>
      {status === "draft" && (
        <p className="text-[11px] text-muted-foreground">
          Draft entries remain hidden from public readers until you explicitly
          publish them.
        </p>
      )}
    </div>
  );
}

