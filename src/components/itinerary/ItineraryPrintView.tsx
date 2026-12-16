import type {
  GeneratedItineraryDay,
  ItineraryCostSummary,
} from "@/types/itinerary";
import type { TripWithRelations } from "@/types/trip";
import { formatActivityTimeRange } from "@/utils/itineraryHelpers";
import { formatTripCurrency, formatTripDateRange } from "@/utils/tripHelpers";

interface ItineraryPrintViewProps {
  trip: TripWithRelations;
  days: GeneratedItineraryDay[];
  costSummary: ItineraryCostSummary;
}

export function ItineraryPrintView({
  trip,
  days,
  costSummary,
}: ItineraryPrintViewProps) {
  return (
    <div className="hidden print:block print:text-black">
      <div className="border-b border-slate-300 pb-4">
        <h1 className="font-display text-2xl font-bold">{trip.trip_name}</h1>
        <p className="text-sm text-slate-700">
          {trip.destination?.name ?? "Custom Destination"}
          {trip.destination?.country ? `, ${trip.destination.country}` : ""} &bull;{" "}
          {formatTripDateRange(trip.start_date, trip.end_date)} &bull;{" "}
          {trip.number_of_travellers} traveller
          {trip.number_of_travellers === 1 ? "" : "s"}
        </p>
        <p className="mt-1 text-xs text-slate-600">
          Total Planned Activities: {costSummary.totalActivities} &bull; Total
          Estimated Activity Cost:{" "}
          {formatTripCurrency(costSummary.totalEstimatedCost, trip.currency)}
        </p>
      </div>

      <div className="mt-6 space-y-6">
        {days.map((day) => (
          <section key={day.date} className="break-inside-avoid space-y-2">
            <div className="flex items-center justify-between border-b border-slate-200 pb-1">
              <h2 className="font-display text-base font-bold">
                Day {day.dayNumber} &ndash; {day.weekday}, {day.formattedDate}
              </h2>
              <span className="text-xs font-semibold">
                {formatTripCurrency(day.totalEstimatedCost, trip.currency)}
              </span>
            </div>

            {day.activities.length === 0 ? (
              <p className="text-xs italic text-slate-500">
                No scheduled activities.
              </p>
            ) : (
              <ul className="space-y-2">
                {day.activities.map((activity) => (
                  <li
                    key={activity.id}
                    className="flex items-start justify-between gap-4 text-xs"
                  >
                    <div>
                      <span className="font-semibold">
                        {formatActivityTimeRange(
                          activity.start_time,
                          activity.end_time
                        )}
                      </span>{" "}
                      &mdash;{" "}
                      <span className="font-bold">{activity.activity_name}</span>{" "}
                      <span className="text-slate-600">
                        ({activity.category})
                      </span>
                      {activity.location_name && (
                        <div className="text-slate-600">
                          Location: {activity.location_name}
                        </div>
                      )}
                      {activity.activity_description && (
                        <div className="text-slate-700">
                          {activity.activity_description}
                        </div>
                      )}
                    </div>
                    <span className="shrink-0 font-semibold">
                      {formatTripCurrency(
                        activity.estimated_cost,
                        trip.currency
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}

