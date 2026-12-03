// A club's logo (D-147): a small picture as a data: URL, PNG, JPEG or WebP only (never SVG, which can carry script),
// at most 150,000 characters, or "" for none. The database checks the same (docs/supabase-club-pages.sql).
export const LOGO_MAX = 150_000;
export const LOGO_DATA = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
export const isLogo = (v: unknown): v is string => typeof v === "string" && (v === "" || (v.length <= LOGO_MAX && LOGO_DATA.test(v)));
