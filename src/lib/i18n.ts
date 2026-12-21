import { cookies } from "next/headers";
import en from "@/locales/en.json";
import ta from "@/locales/ta.json";
import hi from "@/locales/hi.json";

export const LANGS = [
  { code: "en", label: "English" }, { code: "ta", label: "தமிழ்" }, { code: "hi", label: "हिन्दी" },
] as const;
export type Lang = (typeof LANGS)[number]["code"];
export type DictKey = keyof typeof en;
const DICTS: Record<Lang, Record<string, string>> = { en, ta, hi };

export async function getLang(): Promise<Lang> {
  const c = (await cookies()).get("lang")?.value;
  return c === "ta" || c === "hi" ? c : "en";
}

export type T = (key: DictKey) => string;
export function makeT(lang: Lang): T {
  return (key) => DICTS[lang][key] ?? en[key] ?? key;
}

export async function getT(): Promise<{ t: T; lang: Lang }> {
  const lang = await getLang();
  return { t: makeT(lang), lang };
}
