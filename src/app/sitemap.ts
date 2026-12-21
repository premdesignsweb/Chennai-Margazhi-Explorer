import type { MetadataRoute } from "next";
import { getDataset } from "@/lib/data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"; const ds = await getDataset();
  const pages = ["", "/concerts", "/artistes", "/venues", "/instruments", "/calendar", "/map", "/canteens", "/archive"].map((p) => ({ url: site + p }));
  return [...pages, ...ds.concerts.map((c) => ({ url: `${site}/concerts/${c.id}` })), ...ds.artistes.map((a) => ({ url: `${site}/artistes/${a.id}` })), ...ds.venues.map((v) => ({ url: `${site}/venues/${v.id}` }))];
}
