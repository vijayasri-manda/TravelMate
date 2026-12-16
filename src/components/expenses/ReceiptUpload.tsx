import { FileText, Paperclip, Trash2, Upload } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { Button } from "@/components/ui/button";
import { validateReceiptFile } from "@/schemas/expenseSchemas";

interface ReceiptUploadProps {
  existingReceiptPath?: string | null;
  selectedFile: File | null;
  removeExisting: boolean;
  onSelectFile: (file: File | null) => void;
  onRemoveExisting: () => void;
}

export function ReceiptUpload({
  existingReceiptPath,
  selectedFile,
  removeExisting,
  onSelectFile,
  onRemoveExisting,
}: ReceiptUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedFile || !selectedFile.type.startsWith("image/")) {
      setPreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [selectedFile]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    const file = event.target.files?.[0];
    if (!file) return;

    const validationError = validateReceiptFile(file);
    if (validationError) {
      setFileError(validationError);
      event.target.value = "";
      return;
    }

    onSelectFile(file);
  };

  const hasExisting = Boolean(existingReceiptPath) && !removeExisting;

  return (
    <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-medium">Receipt Attachment (Optional)</p>
          <p className="text-xs text-muted-foreground">
            Private storage: JPEG, PNG, WebP, or PDF up to 10 MB.
          </p>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          className="hidden"
          onChange={handleFileChange}
          aria-label="Upload receipt file"
        />

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => inputRef.current?.click()}
        >
          <Upload className="h-4 w-4" aria-hidden="true" />
          {selectedFile || hasExisting ? "Replace Receipt" : "Upload Receipt"}
        </Button>
      </div>

      <ErrorMessage message={fileError} />

      {selectedFile && (
        <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Selected receipt preview"
                className="h-14 w-14 rounded-lg border border-border object-cover"
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </div>
            )}
            <div>
              <p className="text-xs font-semibold text-foreground">
                {selectedFile.name}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {(selectedFile.size / 1024).toFixed(1)} KB &bull; Ready to
                upload privately
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              onSelectFile(null);
              if (inputRef.current) inputRef.current.value = "";
            }}
          >
            <Trash2 className="h-4 w-4 text-destructive" aria-hidden="true" />
            Clear
          </Button>
        </div>
      )}

      {!selectedFile && hasExisting && (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs">
          <span className="flex items-center gap-2 text-muted-foreground">
            <Paperclip className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
            <span>Existing private receipt attached</span>
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 text-xs text-destructive hover:text-destructive"
            onClick={onRemoveExisting}
          >
            Remove
          </Button>
        </div>
      )}
    </div>
  );
}

