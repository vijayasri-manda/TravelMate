# Database Architecture & Security Design

## Entity Relationship Diagram

```mermaid
erDiagram
    profiles ||--o{ trips : "owns"
    profiles ||--o{ trip_members : "participates"
    profiles ||--o{ favorites : "saves"
    profiles ||--o{ reviews : "writes"
    profiles ||--o{ expenses : "logs"
    profiles ||--o{ travel_photos : "uploads"
    profiles ||--o{ journal_entries : "authors"

    destinations ||--o{ trips : "hosts"
    destinations ||--o{ itineraries : "referenced_by"
    destinations ||--o{ favorites : "saved_in"
    destinations ||--o{ reviews : "receives"
    destinations ||--o{ journal_entries : "featured_in"

    trips ||--o{ trip_members : "has"
    trips ||--o{ itineraries : "schedules"
    trips ||--o{ expenses : "tracks"
    trips ||--o{ travel_photos : "contains"
    trips ||--o{ journal_entries : "documented_by"

    journal_entries ||--o{ travel_photos : "attaches"
```

## Row Level Security (RLS) Matrix

| Table | `anon` (Guest) | `authenticated` (Non-member) | `viewer` Member | `editor` Member | `owner` |
| --- | --- | --- | --- | --- | --- |
| `destinations` | Read | Read | Read | Read | Read |
| `profiles` | Read safe display cols only (`id`, `full_name`, `username`, `avatar_url`) | Read display / Update own (`auth.uid() = id`) | Same | Same | Same |
| `trips` | Denied | Denied | Read | Read | Read / Update / Delete |
| `trip_members` | Denied | Denied | Read | Read | Manage members via `add_trip_member_by_identifier` RPC |
| `itineraries` | Denied | Denied | Read | Read / Write | Full CRUD |
| `expenses` | Denied | Denied | Read | Read / Add / Edit own | Full CRUD |
| `favorites` | Denied | Own only | Own only | Own only | Own only |
| `reviews` | Read | Read / Own CRUD (`1` per destination) | Same | Same | Same |
| `journal_entries` | `published` + `public` only | `published` + `public` only | + `published` `trip_members` | + `published` `trip_members` | Full CRUD |
| `travel_photos` | Only attached to `published` + `public` journals | Denied unless trip member or public journal | Read trip photos | Read / Upload | Full CRUD |

## Storage Access Model

- **`avatars`** (`public` read, user-folder write): Objects stored at `<user_id>/*`. Only `auth.uid() = foldername[1]` can upload, update, or delete.
- **`receipts`** (`private`): Objects stored at `<user_id>/<trip_id>/<filename>`. Accessed strictly via short-lived signed URLs (`createSignedUrl`) for verified trip members; UUID regex guard protects folder parsing.
- **`travel-photos`** (`private`): Objects stored at `<user_id>/<trip_id|library>/<filename>`. Accessed via signed URLs (`createSignedUrls`), allowing anonymous/public reads **only** for objects explicitly linked to a `status = 'published' AND visibility = 'public'` journal entry.

## Migrations Summary

All 15 incremental migrations live in `supabase/migrations/` (`001` through `015`) and are documented in [supabase/README.md](../supabase/README.md).

