/** Source registry for the Mylapore Times season schedules. Add a new PDF by adding one entry here. */
export interface PdfSource {
  id: string; name: string; url: string; organizerId: string | null; fixture?: string;
}

export const MYLAPORE_TIMES_SOURCES: PdfSource[] = [
  {
    id: "mylapore-times-sri-parthasarathy-swami-sabha",
    name: "Mylapore Times: Sri Parthasarathy Swami Sabha schedule 2026",
    url: "https://season.mylaporetimes.com/schedules-2026/Sri-Parthasarathi-Swami-Sabha.pdf",
    organizerId: "sri-parthasarathy-swami-sabha",
    fixture: "data/fixtures/sri-parthasarathy-swami-sabha.txt",
  },
  {
    id: "mylapore-times-paddhathi-music-fest",
    name: "Mylapore Times: Paddhathi Music Fest schedule 2026-27",
    url: "https://season.mylaporetimes.com/schedules-2026/Paddhathi-music-fest.pdf",
    organizerId: "sri-parthasarathy-swami-sabha",
    // No fixture: this PDF has only been run live. Venue lines that match no known venue are reported by the importer.
  },
];
