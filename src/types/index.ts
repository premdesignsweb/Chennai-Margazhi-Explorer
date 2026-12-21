/** Types mirror the Supabase table columns (snake_case) so JSON seed data and DB rows share one shape. */
export type Verification = "imported" | "verified" | "sample" | "unverified";
export type Admission = "free" | "paid" | "unknown";
export type ConcertStatus = "scheduled" | "cancelled" | "rescheduled" | "tentative";

export interface Season { id: string; name: string; start_date: string; end_date: string; status: "published" | "draft"; note?: string | null }
export interface Venue {
  id: string; name: string; address: string | null; locality: string | null;
  latitude: number | null; longitude: number | null; website: string | null; map_url: string | null;
  source_url?: string | null; last_verified_at?: string | null; aliases?: string[];
}
export interface Hall { id: string; venue_id: string; name: string }
export interface Organizer { id: string; name: string; website: string | null; source_url?: string | null }
export interface Artiste { id: string; name: string; alt_names: string[]; biography: string | null; image_url: string | null; source_url?: string | null }
export interface Specialization { id: string; name: string; category: "vocal" | "instrument" | "type" }
export interface ConcertArtiste { concert_id: string; artiste_id: string; role: "main" | "accompanist"; instrument: string | null; position: number }
export interface Concert {
  id: string; season_id: string; venue_id: string | null; hall_id: string | null; organizer_id: string | null;
  title: string; date: string; start_time: string | null; end_time: string | null;
  admission_type: Admission; ticket_price: string | null; booking_url: string | null; description: string | null;
  status: ConcertStatus; verification_status: Verification; source_id: string | null; source_url: string | null;
  raw_text: string | null; external_key: string; last_verified_at: string | null;
  festival: string | null;
}
export interface ConcertCategory { concert_id: string; specialization_id: string }
export interface Caterer { id: string; name: string; contact: string | null; website: string | null }
export interface CateringAssignment { id: string; venue_id: string; caterer_id: string; start_date: string | null; end_date: string | null; timings: string | null; source_url: string | null; last_verified_at: string | null }
export interface DailyMenu { id: string; catering_assignment_id: string; menu_date: string; meal_type: "breakfast" | "lunch" | "snacks" | "dinner"; source_url: string | null }
export interface MenuItem { id: string; daily_menu_id: string; name: string; price: string | null }

export interface Dataset {
  seasons: Season[]; venues: Venue[]; halls: Hall[]; organizers: Organizer[]; artistes: Artiste[];
  specializations: Specialization[]; concerts: Concert[]; concert_artistes: ConcertArtiste[]; concert_categories: ConcertCategory[];
  caterers: Caterer[]; catering_assignments: CateringAssignment[]; daily_menus: DailyMenu[]; menu_items: MenuItem[];
}

/** Concert with its related rows attached, ready for display. */
export interface ConcertView extends Concert {
  venue: Venue | null; organizer: Organizer | null;
  performers: (ConcertArtiste & { artiste: Artiste })[];
  categories: string[];
  main: Artiste | null;
}
