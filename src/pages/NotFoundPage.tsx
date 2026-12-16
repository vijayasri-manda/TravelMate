import { Compass } from "lucide-react";
import { Link } from "react-router-dom";
import { EmptyState } from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";

export function NotFoundPage() {
  return (
    <div className="container py-16">
      <div className="mx-auto max-w-lg">
        <EmptyState
          icon={Compass}
          title="Page not found"
          description="Looks like this route isn't on the map yet. Head back home to continue planning your journey."
          action={
            <Button asChild>
              <Link to="/">Back to Home</Link>
            </Button>
          }
        />
      </div>
    </div>
  );
}

