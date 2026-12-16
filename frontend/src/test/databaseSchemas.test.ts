import { describe, expect, it } from "vitest";
import {
  getSupabaseClient,
  isSupabaseConfigured,
} from "@/integrations/supabase/client";
import {
  expenseCreateSchema,
  itineraryCreateSchema,
  profileUpdateSchema,
  reviewCreateSchema,
  tripCreateSchema,
} from "@/schemas/database.schemas";
import { checkDatabaseHealth } from "@/services/healthService";

const SAMPLE_UUID = "11111111-1111-4111-8111-111111111111";

describe("Supabase Client Configuration", () => {
  it("rejects placeholder or malformed credentials", () => {
    expect(isSupabaseConfigured("", "")).toBe(false);
    expect(
      isSupabaseConfigured(
        "https://your-project-id.supabase.co",
        "your-public-anon-key"
      )
    ).toBe(false);
    expect(isSupabaseConfigured("not-a-url", "abc123")).toBe(false);
  });

  it("accepts valid Supabase project URL and anon key", () => {
    expect(
      isSupabaseConfigured(
        "https://abcdefghijklmno.supabase.co",
        "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.sample"
      )
    ).toBe(true);
  });

  it("throws descriptive error when getSupabaseClient is called unconfigured", () => {
    if (!isSupabaseConfigured()) {
      expect(() => getSupabaseClient()).toThrow(/Supabase is not configured/i);
    }
  });

  it("reports unconfigured health status cleanly without fake success", async () => {
    if (!isSupabaseConfigured()) {
      const result = await checkDatabaseHealth();
      expect(result.configured).toBe(false);
      expect(result.connected).toBe(false);
      expect(result.destinationCount).toBeNull();
    }
  });
});

describe("Database Validation Schemas", () => {
  it("validates trip date ranges, traveller counts, and budget", () => {
    const validTrip = tripCreateSchema.safeParse({
      trip_name: "Kyoto Autumn Trail",
      starting_location: "Tokyo",
      start_date: "2027-10-10",
      end_date: "2027-10-18",
      number_of_travellers: 2,
      estimated_budget: 1800,
      currency: "usd",
      status: "planned",
    });
    expect(validTrip.success).toBe(true);
    if (validTrip.success) {
      expect(validTrip.data.currency).toBe("USD");
    }

    const invertedDates = tripCreateSchema.safeParse({
      trip_name: "Invalid Dates",
      starting_location: "Delhi",
      start_date: "2027-10-18",
      end_date: "2027-10-10",
      number_of_travellers: 1,
      estimated_budget: 500,
      currency: "INR",
    });
    expect(invertedDates.success).toBe(false);

    const zeroTravellers = tripCreateSchema.safeParse({
      trip_name: "Zero Travellers",
      starting_location: "Delhi",
      start_date: "2027-10-10",
      end_date: "2027-10-12",
      number_of_travellers: 0,
      estimated_budget: 500,
      currency: "INR",
    });
    expect(zeroTravellers.success).toBe(false);

    const negativeBudget = tripCreateSchema.safeParse({
      trip_name: "Negative Budget",
      starting_location: "Delhi",
      start_date: "2027-10-10",
      end_date: "2027-10-12",
      number_of_travellers: 1,
      estimated_budget: -10,
      currency: "INR",
    });
    expect(negativeBudget.success).toBe(false);
  });

  it("validates itinerary time windows and coordinates", () => {
    const validActivity = itineraryCreateSchema.safeParse({
      trip_id: SAMPLE_UUID,
      activity_name: "Fushimi Inari Sunrise Walk",
      activity_date: "2027-10-11",
      start_time: "06:30",
      end_time: "09:00",
      latitude: 34.9671,
      longitude: 135.7727,
      estimated_cost: 0,
      display_order: 1,
    });
    expect(validActivity.success).toBe(true);

    const invalidTimeWindow = itineraryCreateSchema.safeParse({
      trip_id: SAMPLE_UUID,
      activity_name: "Backwards Time",
      activity_date: "2027-10-11",
      start_time: "14:00",
      end_time: "10:00",
    });
    expect(invalidTimeWindow.success).toBe(false);

    const invalidCoordinates = itineraryCreateSchema.safeParse({
      trip_id: SAMPLE_UUID,
      activity_name: "Invalid Latitude",
      activity_date: "2027-10-11",
      latitude: 120,
      longitude: 75,
    });
    expect(invalidCoordinates.success).toBe(false);
  });

  it("validates expense categories and positive monetary amounts", () => {
    const validExpense = expenseCreateSchema.safeParse({
      trip_id: SAMPLE_UUID,
      category: "Accommodation",
      amount: 145.5,
      currency: "USD",
      expense_date: "2027-10-11",
    });
    expect(validExpense.success).toBe(true);

    const zeroExpense = expenseCreateSchema.safeParse({
      trip_id: SAMPLE_UUID,
      category: "Food",
      amount: 0,
      expense_date: "2027-10-11",
    });
    expect(zeroExpense.success).toBe(false);

    const invalidCategory = expenseCreateSchema.safeParse({
      trip_id: SAMPLE_UUID,
      category: "Gambling",
      amount: 50,
      expense_date: "2027-10-11",
    });
    expect(invalidCategory.success).toBe(false);
  });

  it("validates review ratings and profile usernames", () => {
    expect(
      reviewCreateSchema.safeParse({
        destination_id: SAMPLE_UUID,
        rating: 5,
        review_text: "Unforgettable sunrise views.",
      }).success
    ).toBe(true);

    expect(
      reviewCreateSchema.safeParse({
        destination_id: SAMPLE_UUID,
        rating: 6,
      }).success
    ).toBe(false);

    expect(
      profileUpdateSchema.safeParse({
        full_name: "Aarav Mehta",
        username: "aarav_travels",
      }).success
    ).toBe(true);

    expect(
      profileUpdateSchema.safeParse({
        full_name: "Aarav Mehta",
        username: "ab",
      }).success
    ).toBe(false);
  });
});

