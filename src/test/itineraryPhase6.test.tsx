import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { ActivityForm } from "@/components/itinerary/ActivityForm";
import { DayCard } from "@/components/itinerary/DayCard";
import { ItineraryPrintView } from "@/components/itinerary/ItineraryPrintView";
import { createActivityFormSchema } from "@/schemas/itinerarySchemas";
import type { ItineraryActivity } from "@/types/itinerary";
import type { TripWithRelations } from "@/types/trip";
import {
  calculateItineraryCostSummary,
  sumEstimatedCosts,
} from "@/utils/costCalculations";
import {
  formatActivityTimeRange,
  generateTripDays,
  sortDayActivities,
} from "@/utils/itineraryHelpers";
import {
  doTimeRangesOverlap,
  findConflictingActivitiesForCandidate,
  findDayScheduleConflicts,
} from "@/utils/scheduleValidation";

const TRIP_ID = "33333333-3333-4333-8333-333333333333";
const DEST_ID = "22222222-2222-4222-8222-222222222222";

function makeActivity(
  overrides: Partial<ItineraryActivity> = {}
): ItineraryActivity {
  return {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    trip_id: TRIP_ID,
    destination_id: DEST_ID,
    activity_name: "Visit Baga Beach",
    activity_description: "Morning coastal walk",
    activity_date: "2027-01-20",
    start_time: "09:00:00",
    end_time: "11:00:00",
    location_name: "Baga Beach, Goa",
    latitude: 15.5553,
    longitude: 73.7517,
    estimated_cost: 25,
    display_order: 0,
    category: "Sightseeing",
    is_manual_order: false,
    created_at: "2026-12-16T08:00:00Z",
    updated_at: "2026-12-16T08:00:00Z",
    ...overrides,
  };
}

const sampleTrip: TripWithRelations = {
  id: TRIP_ID,
  user_id: "11111111-1111-4111-8111-111111111111",
  destination_id: DEST_ID,
  trip_name: "Goa Winter Escape",
  starting_location: "Pune",
  start_latitude: 18.5204,
  start_longitude: 73.8567,
  start_date: "2027-01-20",
  end_date: "2027-01-23",
  number_of_travellers: 2,
  estimated_budget: 600,
  currency: "USD",
  travel_preferences: {},
  description: "Four days in Goa",
  status: "upcoming",
  created_at: "2026-12-16T08:00:00Z",
  updated_at: "2026-12-16T08:00:00Z",
  destination: {
    id: DEST_ID,
    name: "Palolem Beach",
    country: "India",
    state: "Goa",
    city: "Canacona",
    image_url: "https://example.com/palolem.jpg",
    category: "Beaches",
    estimated_daily_budget: 45,
    latitude: 15.01,
    longitude: 74.0233,
  },
  effectiveStatus: "upcoming",
  userRole: "owner",
  membersCount: 1,
};

describe("Phase 6 Day Generation, Conflict Detection & Cost Math", () => {
  it("generates dynamic trip days and preserves out-of-range activities", () => {
    const inRange = makeActivity({ activity_date: "2027-01-21" });
    const outOfRange = makeActivity({
      id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
      activity_name: "Old Activity",
      activity_date: "2027-01-28",
    });

    const { days, outOfRangeActivities } = generateTripDays(
      "2027-01-20",
      "2027-01-23",
      [inRange, outOfRange],
      new Date("2027-01-21T10:00:00")
    );

    expect(days).toHaveLength(4);
    expect(days[0].dayNumber).toBe(1);
    expect(days[0].dayStatus).toBe("completed");
    expect(days[1].dayStatus).toBe("today");
    expect(days[1].activities).toHaveLength(1);
    expect(days[2].dayStatus).toBe("upcoming");
    expect(outOfRangeActivities).toHaveLength(1);
    expect(outOfRangeActivities[0].activity_name).toBe("Old Activity");
  });

  it("detects overlapping time intervals while allowing adjacent activities", () => {
    expect(
      doTimeRangesOverlap("09:00", "11:00", "10:00", "12:00")
    ).toBe(true);
    expect(
      doTimeRangesOverlap("09:00", "10:00", "10:00", "11:00")
    ).toBe(false);
    expect(doTimeRangesOverlap(null, null, "10:00", "11:00")).toBe(false);

    const a = makeActivity({
      id: "a1",
      activity_name: "Morning Tour",
      start_time: "09:00",
      end_time: "11:00",
    });
    const b = makeActivity({
      id: "b1",
      activity_name: "Brunch",
      start_time: "10:30",
      end_time: "12:00",
    });
    const c = makeActivity({
      id: "c1",
      activity_name: "Afternoon Walk",
      start_time: "12:00",
      end_time: "14:00",
    });

    const conflicts = findDayScheduleConflicts([a, b, c]);
    expect(conflicts).toHaveLength(1);
    expect(conflicts[0].activityA.id).toBe("a1");
    expect(conflicts[0].activityB.id).toBe("b1");

    const candidateConflicts = findConflictingActivitiesForCandidate([a, c], {
      activity_date: "2027-01-20",
      start_time: "10:00",
      end_time: "11:30",
    });
    expect(candidateConflicts.map((item) => item.id)).toEqual(["a1"]);
  });

  it("distinguishes chronological sorting from manual display_order sorting", () => {
    const late = makeActivity({
      id: "late",
      start_time: "18:00",
      display_order: 0,
      is_manual_order: false,
    });
    const early = makeActivity({
      id: "early",
      start_time: "08:00",
      display_order: 1,
      is_manual_order: false,
    });

    expect(sortDayActivities([late, early]).map((i) => i.id)).toEqual([
      "early",
      "late",
    ]);

    const manualFirst = { ...late, is_manual_order: true };
    const manualSecond = { ...early, is_manual_order: true };
    expect(
      sortDayActivities([manualSecond, manualFirst]).map((i) => i.id)
    ).toEqual(["late", "early"]);
  });

  it("computes floating-point-safe daily and trip cost summaries", () => {
    const act1 = makeActivity({ id: "1", estimated_cost: 0.1 });
    const act2 = makeActivity({ id: "2", estimated_cost: 0.2 });
    const act3 = makeActivity({
      id: "3",
      activity_name: "Scuba Dive",
      estimated_cost: 120.5,
      activity_date: "2027-01-21",
    });

    expect(sumEstimatedCosts([act1, act2])).toBe(0.3);

    const { days } = generateTripDays("2027-01-20", "2027-01-21", [
      act1,
      act2,
      act3,
    ]);
    const summary = calculateItineraryCostSummary(days, [act1, act2, act3]);
    expect(summary.totalEstimatedCost).toBe(120.8);
    expect(summary.totalActivities).toBe(3);
    expect(summary.mostExpensiveActivity?.activity_name).toBe("Scuba Dive");
  });

  it("validates activity dates, time ranges, cost, and coordinates with Zod", () => {
    const schema = createActivityFormSchema("2027-01-20", "2027-01-23");

    expect(
      schema.safeParse({
        activity_name: "Breakfast",
        category: "Food and Dining",
        activity_date: "2027-01-20",
        start_time: "08:00",
        end_time: "09:00",
        estimated_cost: 15,
      }).success
    ).toBe(true);

    expect(
      schema.safeParse({
        activity_name: "Out of Range",
        category: "Other",
        activity_date: "2027-01-25",
        estimated_cost: 10,
      }).success
    ).toBe(false);

    expect(
      schema.safeParse({
        activity_name: "Backwards Time",
        category: "Other",
        activity_date: "2027-01-20",
        start_time: "14:00",
        end_time: "12:00",
        estimated_cost: 10,
      }).success
    ).toBe(false);

    expect(
      schema.safeParse({
        activity_name: "Bad Latitude",
        category: "Other",
        activity_date: "2027-01-20",
        latitude: "95",
        estimated_cost: 10,
      }).success
    ).toBe(false);

    expect(formatActivityTimeRange("08:00", "09:30")).toBe(
      "08:00 AM – 09:30 AM"
    );
  });
});

describe("Phase 6 Itinerary UI, Permissions, Reorder & Print View", () => {
  it("renders DayCard, triggers move-down reorder for editors/owners, and hides actions for viewers", () => {
    const a1 = makeActivity({
      id: "1111",
      activity_name: "Breakfast",
      start_time: "08:00",
      end_time: "09:00",
    });
    const a2 = makeActivity({
      id: "2222",
      activity_name: "Beach Walk",
      start_time: "09:30",
      end_time: "11:00",
      display_order: 1,
    });
    const { days } = generateTripDays("2027-01-20", "2027-01-20", [a1, a2]);

    const onReorder = vi.fn();
    const { rerender } = render(
      <MemoryRouter
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <DayCard
          day={days[0]}
          currency="USD"
          canEdit={true}
          onAddActivityForDay={vi.fn()}
          onEditActivity={vi.fn()}
          onDeleteActivity={vi.fn()}
          onReorderDay={onReorder}
          onResetOrder={vi.fn()}
        />
      </MemoryRouter>
    );

    expect(screen.getByText("Breakfast")).toBeInTheDocument();
    expect(screen.getByText("Beach Walk")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /move breakfast down/i }));
    expect(onReorder).toHaveBeenCalledWith("2027-01-20", ["2222", "1111"]);

    // Viewer role hides edit/delete/add controls
    rerender(
      <MemoryRouter
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <DayCard
          day={days[0]}
          currency="USD"
          canEdit={false}
          onAddActivityForDay={vi.fn()}
          onEditActivity={vi.fn()}
          onDeleteActivity={vi.fn()}
          onReorderDay={onReorder}
          onResetOrder={vi.fn()}
        />
      </MemoryRouter>
    );

    expect(
      screen.queryByRole("button", { name: /add activity/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /edit breakfast/i })
    ).not.toBeInTheDocument();
  });

  it("shows overlap warning in ActivityForm and validates required activity name", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const existing = makeActivity({
      activity_name: "Morning Kayak",
      activity_date: "2027-01-20",
      start_time: "09:00",
      end_time: "11:00",
    });
    const { days } = generateTripDays("2027-01-20", "2027-01-21", [existing]);
    const onSave = vi.fn();

    render(
      <QueryClientProvider client={queryClient}>
        <ActivityForm
          open={true}
          mode="create"
          tripId={TRIP_ID}
          destinationId={DEST_ID}
          tripStartDate="2027-01-20"
          tripEndDate="2027-01-21"
          currency="USD"
          days={days}
          existingActivities={[existing]}
          initialDate="2027-01-20"
          onSave={onSave}
          onClose={vi.fn()}
        />
      </QueryClientProvider>
    );

    fireEvent.change(screen.getByLabelText(/start time/i), {
      target: { value: "10:00" },
    });
    fireEvent.change(screen.getByLabelText(/end time/i), {
      target: { value: "12:00" },
    });

    expect(screen.getByText(/timing overlap warning/i)).toBeInTheDocument();
    expect(screen.getByText(/morning kayak/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /add activity/i }));
    await waitFor(() => {
      expect(
        screen.getByText(/activity name must be at least 2 characters/i)
      ).toBeInTheDocument();
    });
    expect(onSave).not.toHaveBeenCalled();
  });

  it("renders ItineraryPrintView with trip and day details", () => {
    const act = makeActivity({ activity_name: "Sunset Cruise" });
    const { days } = generateTripDays("2027-01-20", "2027-01-20", [act]);
    const summary = calculateItineraryCostSummary(days, [act]);

    render(
      <ItineraryPrintView trip={sampleTrip} days={days} costSummary={summary} />
    );

    expect(screen.getByText("Goa Winter Escape")).toBeInTheDocument();
    expect(screen.getByText("Sunset Cruise")).toBeInTheDocument();
  });
});

