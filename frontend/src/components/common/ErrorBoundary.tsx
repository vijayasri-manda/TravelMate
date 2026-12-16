import { AlertTriangle, Home, RefreshCw } from "lucide-react";
import { Component, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { reportClientError } from "@/utils/errorMonitoring";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    reportClientError(error, {
      scope: "ErrorBoundary",
      route:
        typeof window !== "undefined" ? window.location.pathname : undefined,
    });
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleResetHome = () => {
    this.setState({ hasError: false });
    window.location.assign("/");
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-background p-6 text-foreground">
          <div
            role="alert"
            className="w-full max-w-md space-y-5 rounded-2xl border border-border bg-card p-8 text-center shadow-elevated"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/15 text-destructive">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <h1 className="font-display text-2xl font-bold">
                Something went wrong
              </h1>
              <p className="text-sm text-muted-foreground">
                TravelMate encountered an unexpected rendering error. Your saved
                trips and account data remain safe in Supabase.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <Button type="button" onClick={this.handleReload}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Reload Page
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={this.handleResetHome}
              >
                <Home className="h-4 w-4" aria-hidden="true" />
                Return Home
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

