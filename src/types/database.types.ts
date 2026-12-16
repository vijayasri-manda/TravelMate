export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export const DESTINATION_CATEGORIES = [
  "Beaches",
  "Mountains",
  "Hill stations",
  "Historical places",
  "Religious destinations",
  "Adventure destinations",
  "Wildlife",
  "Waterfalls",
  "Cities",
  "International destinations",
] as const;

export type DestinationCategory = (typeof DESTINATION_CATEGORIES)[number];

export const TRIP_STATUSES = [
  "planned",
  "upcoming",
  "ongoing",
  "completed",
  "cancelled",
] as const;

export type TripStatus = (typeof TRIP_STATUSES)[number];

export const TRIP_MEMBER_ROLES = ["owner", "editor", "viewer"] as const;

export type TripMemberRole = (typeof TRIP_MEMBER_ROLES)[number];

export const EXPENSE_CATEGORIES = [
  "Transportation",
  "Accommodation",
  "Food and Dining",
  "Shopping",
  "Activities and Entertainment",
  "Attraction Tickets",
  "Fuel",
  "Medical and Emergency",
  "Miscellaneous",
  "Food",
  "Activities",
  "Tickets",
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export const ACTIVITY_CATEGORIES = [
  "Food and Dining",
  "Sightseeing",
  "Adventure",
  "Transportation",
  "Accommodation",
  "Shopping",
  "Nature",
  "Entertainment",
  "Religious and Cultural Visits",
  "Other",
] as const;

export type ActivityCategory = (typeof ACTIVITY_CATEGORIES)[number];

export const JOURNAL_VISIBILITIES = [
  "private",
  "trip_members",
  "public",
] as const;

export type JournalVisibility = (typeof JOURNAL_VISIBILITIES)[number];

export const JOURNAL_STATUSES = ["draft", "published"] as const;

export type JournalStatus = (typeof JOURNAL_STATUSES)[number];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string;
          username: string | null;
          email: string;
          avatar_url: string | null;
          bio: string | null;
          phone: string | null;
          country: string | null;
          preferred_travel_style: string | null;
          preferred_destinations: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string;
          username?: string | null;
          email: string;
          avatar_url?: string | null;
          bio?: string | null;
          phone?: string | null;
          country?: string | null;
          preferred_travel_style?: string | null;
          preferred_destinations?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string;
          username?: string | null;
          email?: string;
          avatar_url?: string | null;
          bio?: string | null;
          phone?: string | null;
          country?: string | null;
          preferred_travel_style?: string | null;
          preferred_destinations?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      destinations: {
        Row: {
          id: string;
          name: string;
          country: string;
          state: string;
          city: string;
          description: string;
          category: DestinationCategory;
          image_url: string;
          latitude: number;
          longitude: number;
          estimated_daily_budget: number;
          best_time_to_visit: string;
          average_rating: number;
          is_featured: boolean;
          attractions: string[];
          travel_styles: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          country: string;
          state?: string;
          city?: string;
          description: string;
          category: DestinationCategory;
          image_url: string;
          latitude: number;
          longitude: number;
          estimated_daily_budget?: number;
          best_time_to_visit?: string;
          average_rating?: number;
          is_featured?: boolean;
          attractions?: string[];
          travel_styles?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          country?: string;
          state?: string;
          city?: string;
          description?: string;
          category?: DestinationCategory;
          image_url?: string;
          latitude?: number;
          longitude?: number;
          estimated_daily_budget?: number;
          best_time_to_visit?: string;
          average_rating?: number;
          is_featured?: boolean;
          attractions?: string[];
          travel_styles?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      trips: {
        Row: {
          id: string;
          user_id: string;
          destination_id: string | null;
          trip_name: string;
          starting_location: string;
          start_latitude: number | null;
          start_longitude: number | null;
          start_date: string;
          end_date: string;
          number_of_travellers: number;
          estimated_budget: number;
          currency: string;
          travel_preferences: Json;
          description: string | null;
          status: TripStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          destination_id?: string | null;
          trip_name: string;
          starting_location: string;
          start_latitude?: number | null;
          start_longitude?: number | null;
          start_date: string;
          end_date: string;
          number_of_travellers?: number;
          estimated_budget?: number;
          currency?: string;
          travel_preferences?: Json;
          description?: string | null;
          status?: TripStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          destination_id?: string | null;
          trip_name?: string;
          starting_location?: string;
          start_latitude?: number | null;
          start_longitude?: number | null;
          start_date?: string;
          end_date?: string;
          number_of_travellers?: number;
          estimated_budget?: number;
          currency?: string;
          travel_preferences?: Json;
          description?: string | null;
          status?: TripStatus;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "trips_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "trips_destination_id_fkey";
            columns: ["destination_id"];
            isOneToOne: false;
            referencedRelation: "destinations";
            referencedColumns: ["id"];
          }
        ];
      };
      trip_members: {
        Row: {
          id: string;
          trip_id: string;
          user_id: string;
          role: TripMemberRole;
          joined_at: string;
        };
        Insert: {
          id?: string;
          trip_id: string;
          user_id: string;
          role?: TripMemberRole;
          joined_at?: string;
        };
        Update: {
          id?: string;
          trip_id?: string;
          user_id?: string;
          role?: TripMemberRole;
          joined_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "trip_members_trip_id_fkey";
            columns: ["trip_id"];
            isOneToOne: false;
            referencedRelation: "trips";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "trip_members_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          }
        ];
      };
      itineraries: {
        Row: {
          id: string;
          trip_id: string;
          destination_id: string | null;
          activity_name: string;
          activity_description: string | null;
          activity_date: string;
          start_time: string | null;
          end_time: string | null;
          location_name: string | null;
          latitude: number | null;
          longitude: number | null;
          estimated_cost: number;
          display_order: number;
          category: ActivityCategory;
          is_manual_order: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          trip_id: string;
          destination_id?: string | null;
          activity_name: string;
          activity_description?: string | null;
          activity_date: string;
          start_time?: string | null;
          end_time?: string | null;
          location_name?: string | null;
          latitude?: number | null;
          longitude?: number | null;
          estimated_cost?: number;
          display_order?: number;
          category?: ActivityCategory;
          is_manual_order?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          trip_id?: string;
          destination_id?: string | null;
          activity_name?: string;
          activity_description?: string | null;
          activity_date?: string;
          start_time?: string | null;
          end_time?: string | null;
          location_name?: string | null;
          latitude?: number | null;
          longitude?: number | null;
          estimated_cost?: number;
          display_order?: number;
          category?: ActivityCategory;
          is_manual_order?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "itineraries_trip_id_fkey";
            columns: ["trip_id"];
            isOneToOne: false;
            referencedRelation: "trips";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "itineraries_destination_id_fkey";
            columns: ["destination_id"];
            isOneToOne: false;
            referencedRelation: "destinations";
            referencedColumns: ["id"];
          }
        ];
      };
      expenses: {
        Row: {
          id: string;
          trip_id: string;
          user_id: string;
          category: ExpenseCategory;
          amount: number;
          currency: string;
          description: string | null;
          expense_date: string;
          receipt_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          trip_id: string;
          user_id: string;
          category: ExpenseCategory;
          amount: number;
          currency?: string;
          description?: string | null;
          expense_date: string;
          receipt_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          trip_id?: string;
          user_id?: string;
          category?: ExpenseCategory;
          amount?: number;
          currency?: string;
          description?: string | null;
          expense_date?: string;
          receipt_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "expenses_trip_id_fkey";
            columns: ["trip_id"];
            isOneToOne: false;
            referencedRelation: "trips";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "expenses_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          }
        ];
      };
      favorites: {
        Row: {
          id: string;
          user_id: string;
          destination_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          destination_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          destination_id?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "favorites_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "favorites_destination_id_fkey";
            columns: ["destination_id"];
            isOneToOne: false;
            referencedRelation: "destinations";
            referencedColumns: ["id"];
          }
        ];
      };
      reviews: {
        Row: {
          id: string;
          user_id: string;
          destination_id: string;
          rating: number;
          title: string | null;
          review_text: string | null;
          visit_date: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          destination_id: string;
          rating: number;
          title?: string | null;
          review_text?: string | null;
          visit_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          destination_id?: string;
          rating?: number;
          title?: string | null;
          review_text?: string | null;
          visit_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "reviews_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reviews_destination_id_fkey";
            columns: ["destination_id"];
            isOneToOne: false;
            referencedRelation: "destinations";
            referencedColumns: ["id"];
          }
        ];
      };
      travel_photos: {
        Row: {
          id: string;
          trip_id: string | null;
          user_id: string;
          journal_entry_id: string | null;
          image_url: string;
          storage_path: string | null;
          caption: string | null;
          alt_text: string | null;
          display_order: number;
          uploaded_at: string;
        };
        Insert: {
          id?: string;
          trip_id?: string | null;
          user_id: string;
          journal_entry_id?: string | null;
          image_url: string;
          storage_path?: string | null;
          caption?: string | null;
          alt_text?: string | null;
          display_order?: number;
          uploaded_at?: string;
        };
        Update: {
          id?: string;
          trip_id?: string | null;
          user_id?: string;
          journal_entry_id?: string | null;
          image_url?: string;
          storage_path?: string | null;
          caption?: string | null;
          alt_text?: string | null;
          display_order?: number;
          uploaded_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "travel_photos_trip_id_fkey";
            columns: ["trip_id"];
            isOneToOne: false;
            referencedRelation: "trips";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "travel_photos_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "travel_photos_journal_entry_id_fkey";
            columns: ["journal_entry_id"];
            isOneToOne: false;
            referencedRelation: "journal_entries";
            referencedColumns: ["id"];
          }
        ];
      };
      journal_entries: {
        Row: {
          id: string;
          user_id: string;
          trip_id: string | null;
          destination_id: string | null;
          title: string;
          content: string;
          entry_date: string;
          location_name: string | null;
          tags: string[];
          visibility: JournalVisibility;
          status: JournalStatus;
          created_at: string;
          updated_at: string;
          published_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          trip_id?: string | null;
          destination_id?: string | null;
          title: string;
          content?: string;
          entry_date: string;
          location_name?: string | null;
          tags?: string[];
          visibility?: JournalVisibility;
          status?: JournalStatus;
          created_at?: string;
          updated_at?: string;
          published_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          trip_id?: string | null;
          destination_id?: string | null;
          title?: string;
          content?: string;
          entry_date?: string;
          location_name?: string | null;
          tags?: string[];
          visibility?: JournalVisibility;
          status?: JournalStatus;
          created_at?: string;
          updated_at?: string;
          published_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "journal_entries_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "journal_entries_trip_id_fkey";
            columns: ["trip_id"];
            isOneToOne: false;
            referencedRelation: "trips";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "journal_entries_destination_id_fkey";
            columns: ["destination_id"];
            isOneToOne: false;
            referencedRelation: "destinations";
            referencedColumns: ["id"];
          }
        ];
      };
    };
    Views: {
      destinations_with_stats: {
        Row: {
          id: string;
          name: string;
          country: string;
          state: string;
          city: string;
          description: string;
          category: DestinationCategory;
          image_url: string;
          latitude: number;
          longitude: number;
          estimated_daily_budget: number;
          best_time_to_visit: string;
          average_rating: number;
          is_featured: boolean;
          attractions: string[];
          travel_styles: string[];
          created_at: string;
          updated_at: string;
          favorites_count: number;
          reviews_count: number;
          popularity_score: number;
        };
        Relationships: [];
      };
    };
    Functions: {
      is_trip_owner: {
        Args: { p_trip_id: string; p_user_id: string };
        Returns: boolean;
      };
      is_trip_member: {
        Args: { p_trip_id: string; p_user_id: string };
        Returns: boolean;
      };
      can_edit_trip: {
        Args: { p_trip_id: string; p_user_id: string };
        Returns: boolean;
      };
      is_username_available: {
        Args: { p_username: string };
        Returns: boolean;
      };
      add_trip_member_by_identifier: {
        Args: { p_trip_id: string; p_identifier: string; p_role?: string };
        Returns: {
          id: string;
          trip_id: string;
          user_id: string;
          role: string;
          joined_at: string;
          full_name: string;
          username: string | null;
          avatar_url: string | null;
        }[];
      };
      reorder_itinerary_activities: {
        Args: {
          p_trip_id: string;
          p_activity_date: string;
          p_ordered_ids: string[];
        };
        Returns: undefined;
      };
      is_public_published_journal: {
        Args: { p_entry_id: string };
        Returns: boolean;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];
export type TablesInsert<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Insert"];
export type TablesUpdate<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Update"];

