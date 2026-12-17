import { ExternalLink, FileText, X } from "lucide-react";
import { useEffect, useState } from "react";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { expenseService } from "@/services/expenseService";
import { mapAuthError } from "@/utils/errorMapper";

interface ReceiptPreviewModalProps {
  receiptPath: string | null;
  title?: string;
  onClose: () => void;
}

export function ReceiptPreviewModal({
  receiptPath,
  title = "Expense Receipt",
  onClose,
}: ReceiptPreviewModalProps) {
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!receiptPath) {
      setSignedUrl(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    expenseService
      .getSignedReceiptUrl(receiptPath, 300)
      .then((url) => {
        if (!cancelled) setSignedUrl(url);
      })
      .catch((err) => {
        if (!cancelled) setError(mapAuthError(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [receiptPath]);

  if (!receiptPath) return null;

  const isPdf = receiptPath.toLowerCase().endsWith(".pdf");

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-border bg-card p-5 shadow-elevated">
        <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
          <div>
            <h2
              id="receipt-modal-title"
              className="font-display text-lg font-bold"
            >
              {title}
            </h2>
            <p className="text-xs text-muted-foreground">
              Time-limited signed access URL (expires in 5 minutes).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close receipt viewer"
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {loading ? (
          <LoadingSpinner label="Generating secure signed receipt URL..." />
        ) : error ? (
          <ErrorMessage message={error} />
        ) : signedUrl ? (
          <div className="space-y-4">
            {isPdf ? (
              <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-muted/30 p-8 text-center">
                <FileText className="h-10 w-10 text-primary" aria-hidden="true" />
                <p className="text-sm font-medium">PDF Receipt Document</p>
                <Button asChild size="sm" variant="accent">
                  <a href={signedUrl} target="_blank" rel="noopener noreferrer">
                    Open / Download PDF
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                </Button>
              </div>
            ) : (
              <div className="max-h-[65vh] overflow-auto rounded-xl border border-border bg-muted/20 p-2">
                <img
                  src={signedUrl}
                  alt={title}
                  className="mx-auto max-h-[60vh] rounded-lg object-contain"
                />
              </div>
            )}

            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" asChild>
                <a href={signedUrl} target="_blank" rel="noopener noreferrer">
                  Open in New Tab
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </Button>
              <Button type="button" size="sm" onClick={onClose}>
                Close
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

