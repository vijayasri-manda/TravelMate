import { Loader2, MapPin, Search } from "lucide-react";
import { useState } from "react";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { geocodingService } from "@/services/geocodingService";
import type { GeocodingCandidate } from "@/types/map";

interface PlaceGeocoderInputProps {
  label?: string;
  placeholder?: string;
  onSelectCandidate: (candidate: GeocodingCandidate) => void;
}

export function PlaceGeocoderInput({
  label = "Find Coordinates by Place Name",
  placeholder = "Search an address, landmark, or city (min 3 characters)...",
  onSelectCandidate,
}: PlaceGeocoderInputProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GeocodingCandidate[]>([]);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (event: React.FormEvent) => {
    event.preventDefault();
    if (query.trim().length < 3) {
      setError("Enter at least 3 characters to search.");
      return;
    }
    setError(null);
    setSearching(true);
    try {
      const candidates = await geocodingService.searchPlaces(query);
      setResults(candidates);
      if (candidates.length === 0) {
        setError("No matching locations found. Try refining the place name or enter coordinates manually.");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Geocoding service unavailable. Enter coordinates manually."
      );
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="space-y-2.5 rounded-xl border border-border bg-muted/20 p-3.5">
      <label className="block text-xs font-semibold text-foreground">
        {label}
      </label>

      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            className="h-9 pl-8 text-xs"
          />
        </div>
        <Button type="submit" size="sm" variant="outline" disabled={searching}>
          {searching ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            "Search"
          )}
        </Button>
      </form>

      <ErrorMessage message={error} />

      {results.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-[11px] text-muted-foreground">
            Select a result to apply verified coordinates (Source: {results[0].attribution}):
          </p>
          <ul className="max-h-40 space-y-1 overflow-y-auto">
            {results.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelectCandidate(item);
                    setResults([]);
                  }}
                  className="flex w-full items-start gap-2 rounded-lg border border-border bg-card p-2 text-left text-xs hover:border-primary/50"
                >
                  <MapPin
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-secondary"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-medium text-foreground">
                      {item.displayName}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {item.latitude.toFixed(5)}, {item.longitude.toFixed(5)}
                    </p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

