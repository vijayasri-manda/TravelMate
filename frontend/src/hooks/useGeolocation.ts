import { useCallback, useState } from "react";

export interface UserGeoPosition {
  latitude: number;
  longitude: number;
  accuracyMeters: number | null;
}

export function useGeolocation() {
  const [position, setPosition] = useState<UserGeoPosition | null>(null);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const locateMe = useCallback(() => {
    setError(null);

    if (
      typeof navigator === "undefined" ||
      !("geolocation" in navigator)
    ) {
      setError(
        "Geolocation is not supported by your browser. You can still pan, zoom, or search locations manually."
      );
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPosition({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracyMeters: Number.isFinite(pos.coords.accuracy)
            ? Math.round(pos.coords.accuracy)
            : null,
        });
        setLocating(false);
      },
      (geoErr) => {
        setLocating(false);
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          setError(
            "Location permission was denied. Your privacy is respected—use search or manual coordinates instead."
          );
        } else if (geoErr.code === geoErr.TIMEOUT) {
          setError(
            "Location request timed out. Try again or enter your location manually."
          );
        } else {
          setError(
            "Current location is unavailable right now. Use search or pan the map manually."
          );
        }
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  }, []);

  const clearLocation = useCallback(() => {
    setPosition(null);
    setError(null);
  }, []);

  return {
    position,
    locating,
    error,
    locateMe,
    clearLocation,
  };
}

