import { ChevronDown, ChevronUp, ListOrdered } from "lucide-react";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { RouteStepInstruction } from "@/types/route";
import { formatRouteDistance, formatRouteDuration } from "@/utils/routeHelpers";

interface RouteInstructionsProps {
  instructions: RouteStepInstruction[];
}

export function RouteInstructions({ instructions }: RouteInstructionsProps) {
  const [expanded, setExpanded] = useState(false);

  if (instructions.length === 0) return null;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <ListOrdered className="h-4 w-4 text-primary" aria-hidden="true" />
          Turn-by-Turn Instructions ({instructions.length})
        </CardTitle>
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          {expanded ? (
            <>
              Hide <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            </>
          ) : (
            <>
              Show <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            </>
          )}
        </button>
      </CardHeader>

      {expanded && (
        <CardContent>
          <ol className="max-h-64 space-y-2 overflow-y-auto text-xs">
            {instructions.map((step, index) => (
              <li
                key={`${index}-${step.instruction}`}
                className="flex items-start justify-between gap-3 rounded-lg border border-border/70 bg-muted/20 px-3 py-2"
              >
                <span className="text-foreground">
                  <strong className="mr-1.5 text-primary">{index + 1}.</strong>
                  {step.instruction}
                </span>
                <span className="shrink-0 text-[11px] text-muted-foreground">
                  {formatRouteDistance(step.distanceMeters)} &bull;{" "}
                  {formatRouteDuration(step.durationSeconds)}
                </span>
              </li>
            ))}
          </ol>
        </CardContent>
      )}
    </Card>
  );
}

