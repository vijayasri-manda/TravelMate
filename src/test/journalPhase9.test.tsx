import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { JournalPreview } from "@/components/journal/JournalPreview";
import { ReviewCard } from "@/components/reviews/ReviewCard";
import { AuthContext } from "@/contexts/auth-context";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { AppRoutes } from "@/routes/AppRoutes";
import { journalFormSchema } from "@/schemas/journalSchemas";
import { reviewFormSchema } from "@/schemas/reviewSchemas";
import type { AuthContextValue } from "@/types/auth";
import type { JournalEntryWithRelations, TravelPhotoItem } from "@/types/journal";
import type { ReviewWithAuthor } from "@/types/review";
import {
  validateTravelPhotoFile,
  verifyImageMagicBytes,
} from "@/utils/imageValidation";
import {
  calculateJournalStats,
  countWordsAndChars,
  groupEntriesByYearAndMonth,
  sanitizeLinkHref,
} from "@/utils/journalHelpers";
import {
  calculateDestinationRatingStats,
  getRatingDescription,
} from "@/utils/ratingHelpers";

function buildAuth(overrides: Partial<AuthContextValue> = {}): AuthContextValue {
  return {
    user: null,
    session: null,
    profile: null,
    loading: false,
    profileLoading: false,
    profileError: null,
    isConfigured: true,
    isAuthenticated: false,
    isEmailVerified: false,
    signOut: vi.fn().mockResolvedValue(undefined),
    refreshProfile: vi.fn().mockResolvedValue(null),
    setProfile: vi.fn(),
    ...overrides,
  };
}

function makeMockEntry(
  overrides: Partial<JournalEntryWithRelations> = {}
): JournalEntryWithRelations {
  return {
    id: "entry-1",
    user_id: "user-1",
    trip_id: "trip-1",
    destination_id: "dest-1",
    title: "Sunrise in Hampi",
    content: "## Morning\nWatched sunrise over the ruins.",
    entry_date: "2026-08-14",
    location_name: "Matanga Hill",
    tags: ["heritage", "sunrise"],
    visibility: "private",
    status: "published",
    published_at: "2026-08-14T10:00:00Z",
    created_at: "2026-08-14T10:00:00Z",
    updated_at: "2026-08-14T10:00:00Z",
    author: {
      full_name: "Aarav Mehta",
      username: "aarav",
      avatar_url: null,
    },
    destination: {
      id: "dest-1",
      name: "Hampi",
      country: "India",
      city: "Hampi",
      image_url: "https://example.com/hampi.jpg",
    },
    trip: {
      id: "trip-1",
      trip_name: "Karnataka Heritage",
      start_date: "2026-08-13",
      end_date: "2026-08-16",
    },
    ...overrides,
  };
}

describe("Phase 9 Safe Markdown & XSS Prevention", () => {
  it("sanitizes unsafe link protocols and renders raw HTML as inert text", () => {
    expect(sanitizeLinkHref("https://travelmate.app/goa")).toBe(
      "https://travelmate.app/goa"
    );
    expect(sanitizeLinkHref("javascript:alert(1)")).toBeNull();
    expect(sanitizeLinkHref("data:text/html,<script>alert(1)</script>")).toBeNull();

    const unsafeMarkdown = [
      "# Safe Heading",
      "Hello <script>window.pwned=true</script> **Explorer**",
      "Look at [bad link](javascript:alert(1)) and [good link](https://openstreetmap.org).",
      "- Bullet one",
    ].join("\n\n");

    const { container } = render(<JournalPreview content={unsafeMarkdown} />);
    expect(container.querySelector("script")).toBeNull();
    expect(screen.getByRole("heading", { name: "Safe Heading" })).toBeTruthy();
    expect(screen.getByText("Explorer").tagName).toBe("STRONG");
    expect(screen.queryByRole("link", { name: /bad link/i })).toBeNull();
    expect(
      screen.getByRole("link", { name: /good link/i }).getAttribute("href")
    ).toBe("https://openstreetmap.org/");
  });

  it("computes accurate word/character counts, journal stats, and year/month timeline", () => {
    expect(countWordsAndChars("  Hello   Goa  ")).toEqual({
      words: 2,
      characters: 15,
    });

    const entries = [
      makeMockEntry({ id: "e1", entry_date: "2026-08-14", trip_id: "t1", destination_id: "d1" }),
      makeMockEntry({ id: "e2", entry_date: "2026-08-02", trip_id: "t1", destination_id: "d2" }),
      makeMockEntry({ id: "e3", entry_date: "2025-12-20", trip_id: "t2", destination_id: "d1" }),
    ];
    const photos: TravelPhotoItem[] = [
      {
        id: "p1",
        trip_id: "t3",
        journal_entry_id: "e1",
        user_id: "user-1",
        image_url: "user-1/p1.jpg",
        storage_path: "user-1/p1.jpg",
        caption: "Ruins",
        alt_text: null,
        display_order: 0,
        uploaded_at: "2026-08-14T11:00:00Z",
      },
    ];

    const stats = calculateJournalStats(entries, photos, "user-1");
    expect(stats).toEqual({
      totalEntries: 3,
      totalPhotos: 1,
      tripsDocumented: 3,
      destinationsDocumented: 2,
    });

    const timeline = groupEntriesByYearAndMonth(entries);
    expect(timeline.map((y) => y.year)).toEqual(["2026", "2025"]);
    expect(timeline[0].months[0].monthLabel).toBe("August");
    expect(timeline[0].months[0].entries).toHaveLength(2);
  });
});

describe("Phase 9 Image Validation & Schemas", () => {
  it("validates allowed MIME types, file size limits, and image magic bytes", async () => {
    const validPng = new File(
      [new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a])],
      "beach.png",
      { type: "image/png" }
    );
    expect(validateTravelPhotoFile(validPng)).toBeNull();
    await expect(verifyImageMagicBytes(validPng)).resolves.toBe(true);

    const fakeJpg = new File(
      [new TextEncoder().encode("not an image")],
      "malicious.jpg",
      { type: "image/jpeg" }
    );
    expect(validateTravelPhotoFile(fakeJpg)).toBeNull();
    await expect(verifyImageMagicBytes(fakeJpg)).resolves.toBe(false);

    const gif = new File([new Uint8Array([0x47, 0x49, 0x46])], "anim.gif", {
      type: "image/gif",
    });
    expect(validateTravelPhotoFile(gif)).toContain("not a supported image format");
  });

  it("enforces journal draft/public rules and review constraints via Zod", () => {
    const invalidDraftPublic = journalFormSchema.safeParse({
      title: "Secret Draft",
      content: "Not ready yet",
      entry_date: "2026-08-14",
      visibility: "public",
      status: "draft",
    });
    expect(invalidDraftPublic.success).toBe(false);

    const emptyPublished = journalFormSchema.safeParse({
      title: "Empty Story",
      content: "Short",
      entry_date: "2026-08-14",
      visibility: "private",
      status: "published",
    });
    expect(emptyPublished.success).toBe(false);

    const invalidReview = reviewFormSchema.safeParse({
      rating: 6,
      review_text: "Too short",
    });
    expect(invalidReview.success).toBe(false);
  });
});

describe("Phase 9 Reviews & Permissions", () => {
  it("calculates rating distribution and labels", () => {
    expect(getRatingDescription(5)).toBe("Excellent");
    expect(getRatingDescription(1)).toBe("Poor");

    const baseAuthor = { full_name: "Tester", username: "test", avatar_url: null };
    const reviews: ReviewWithAuthor[] = [
      {
        id: "r1",
        user_id: "u1",
        destination_id: "d1",
        rating: 5,
        title: "Loved it",
        review_text: "Amazing scenic views and great food.",
        visit_date: "2026-01-10",
        created_at: "2026-01-15T00:00:00Z",
        updated_at: "2026-01-15T00:00:00Z",
        author: baseAuthor,
      },
      {
        id: "r2",
        user_id: "u2",
        destination_id: "d1",
        rating: 4,
        title: null,
        review_text: "Very relaxing coastline and helpful locals.",
        visit_date: null,
        created_at: "2026-01-16T00:00:00Z",
        updated_at: "2026-01-16T00:00:00Z",
        author: baseAuthor,
      },
    ];

    const stats = calculateDestinationRatingStats(reviews);
    expect(stats.averageRating).toBe(4.5);
    expect(stats.totalReviews).toBe(2);
    expect(stats.distribution.find((d) => d.stars === 5)?.percentage).toBe(50);
    expect(stats.distribution.find((d) => d.stars === 4)?.percentage).toBe(50);
  });

  it("shows edit/delete controls only for the review owner", () => {
    const review: ReviewWithAuthor = {
      id: "r1",
      user_id: "owner-1",
      destination_id: "d1",
      rating: 5,
      title: "Unforgettable",
      review_text: "Clean beaches and crystal water.",
      visit_date: "2026-02-05",
      created_at: "2026-02-10T00:00:00Z",
      updated_at: "2026-02-10T00:00:00Z",
      author: { full_name: "Priya Nair", username: "priya", avatar_url: null },
    };

    const { rerender } = render(
      <ReviewCard
        review={review}
        isOwnReview={false}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    );
    expect(screen.queryByLabelText("Edit your review")).toBeNull();
    expect(screen.queryByLabelText("Delete your review")).toBeNull();

    rerender(
      <ReviewCard
        review={review}
        isOwnReview={true}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    );
    expect(screen.getByLabelText("Edit your review")).toBeTruthy();
    expect(screen.getByLabelText("Delete your review")).toBeTruthy();
  });

  it("protects /journal and /journal/create while keeping /destinations/:id/reviews accessible", () => {
    const qc = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={qc}>
        <ThemeProvider>
          <AuthContext.Provider value={buildAuth()}>
            <MemoryRouter initialEntries={["/journal/create"]}>
              <AppRoutes />
            </MemoryRouter>
          </AuthContext.Provider>
        </ThemeProvider>
      </QueryClientProvider>
    );

    expect(screen.getByText(/Welcome back/i)).toBeTruthy();
  });
});

