import { Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/hooks/useDebounce";

interface DestinationSearchProps {
  value: string;
  onSearchChange: (nextSearch: string) => void;
}

export function DestinationSearch({
  value,
  onSearchChange,
}: DestinationSearchProps) {
  const [inputValue, setInputValue] = useState(value);
  const debouncedValue = useDebounce(inputValue, 350);

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  useEffect(() => {
    if (debouncedValue !== value) {
      onSearchChange(debouncedValue);
    }
  }, [debouncedValue, value, onSearchChange]);

  const handleClear = () => {
    setInputValue("");
    onSearchChange("");
  };

  return (
    <div className="relative w-full">
      <Search
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <Input
        type="search"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        placeholder="Search by destination name, city, state, or country (e.g. Goa, Kyoto, Alps)..."
        aria-label="Search destinations"
        className="h-12 rounded-xl border-border/90 bg-card pl-10 pr-10 text-sm shadow-soft"
      />
      {inputValue && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

