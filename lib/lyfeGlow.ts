import { randomInt } from "crypto";

/**
 * December Glow: MedLYFE's exosome skin treatment campaign.
 *
 * This app carries the landing page only. Payment, the place count and the
 * check on an insider code all happen on Mezo, so every call to action here
 * is a link to Mezo's treatment page and nothing on this side takes money,
 * writes a booking or claims to know how many places are left.
 *
 * Every number on the page comes from LYFE_GLOW and nowhere else.
 */
export const LYFE_GLOW = {
  name: "December Glow: exosome skin treatment",
  listPriceNaira: 500_000,
  insiderPriceNaira: 350_000,
  places: 10,
  /** Lagos time. After this the page says December is closed. */
  closes: "2026-12-15T23:59:00+01:00",
  /**
   * Sign-off flag. The page is a preview until a MedLYFE clinician has read
   * it, and it only goes public when this is true AND signedOffBy is filled
   * in, so flipping one without the other does nothing.
   */
  live: false,
  signedOffBy: null as string | null,
  /** Mezo's treatment page. Checkout, the code check and the place count live there. */
  bookUrl: "https://mezohealth.com/treatments/exosome-skin-treatment",
  /** Section anchors on that page: the single session and the programme. */
  bookAnchor: "book",
  bundleAnchor: "bundle",
  /** MedLYFE's discovery-call page on Mezo. */
  callUrl: "https://mezohealth.com/call/medlyfe",
  callRef: "glow",
  /** The second offer: the 3-month skin programme with an exosome session. */
  bundle: {
    name: "Exosome + 3-month skin programme",
    priceNaira: 1_300_000,
  },
} as const;

export const GLOW_BUNDLE_LINE: GlowLine = {
  text: "Our three-month skin programme, with an exosome session included.",
  confirm: "to confirm with MedLYFE: what the programme includes",
};

/** The price line under the headline figure. */
export const GLOW_PRICE_UNIT: GlowLine = {
  text: "per session (one area)",
  confirm: "to confirm with MedLYFE: per area and combined areas",
};

export const GLOW_CALL_NOTE = "A call does not hold one of the 10 places.";

/** Where the personal links in the guest CSV point. */
export const LYFE_GLOW_PAGE_URL = "https://www.consultforafrica.com/lyfe/glow";

/**
 * Six characters from an alphabet with no 0, O, 1 or I, so a code read aloud
 * on the phone or copied off a WhatsApp message cannot be misread.
 */
export const GLOW_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const GLOW_CODE_LENGTH = 6;

/** Upper-cases and strips spaces and dashes. Returns null if it is not code shaped. */
export function normaliseGlowCode(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const code = raw.toUpperCase().replace(/[\s-]/g, "");
  return isGlowCodeShape(code) ? code : null;
}

export function isGlowCodeShape(code: string): boolean {
  if (code.length !== GLOW_CODE_LENGTH) return false;
  for (const ch of code) if (!GLOW_CODE_ALPHABET.includes(ch)) return false;
  return true;
}

/** A fresh random code. `pick` is injectable for tests. */
export function newGlowCode(pick: (n: number) => number = randomInt): string {
  let out = "";
  for (let i = 0; i < GLOW_CODE_LENGTH; i++) out += GLOW_CODE_ALPHABET[pick(GLOW_CODE_ALPHABET.length)];
  return out;
}

/**
 * The Mezo links for the two calls to action. A code that is code shaped is
 * passed through as it stands; whether it is a real one is Mezo's decision,
 * because the list of codes is private and is not on this server.
 */
function mezoLink(code: string | null, anchor: string): string {
  const q = code ? `?code=${encodeURIComponent(code)}` : "";
  return `${LYFE_GLOW.bookUrl}${q}#${anchor}`;
}

/** "Book now": Mezo's booking section. */
export function glowBookUrl(code: string | null): string {
  return mezoLink(code, LYFE_GLOW.bookAnchor);
}

/** "Book now" for the programme: Mezo's bundle section. */
export function glowBundleUrl(code: string | null): string {
  return mezoLink(code, LYFE_GLOW.bundleAnchor);
}

/** "Schedule a discovery call": MedLYFE's call page on Mezo. */
export function glowCallUrl(code: string | null): string {
  const q = new URLSearchParams({ ref: LYFE_GLOW.callRef });
  if (code) q.set("code", code);
  return `${LYFE_GLOW.callUrl}?${q.toString()}`;
}

export function glowIsClosed(now: Date = new Date()): boolean {
  return now.getTime() > new Date(LYFE_GLOW.closes).getTime();
}

export type GlowGate = "LIVE" | "PREVIEW" | "HIDDEN";

/**
 * LIVE once signed off; before that, PREVIEW for whoever holds the token and
 * HIDDEN (a 404) for everybody else. No token configured means no preview.
 */
export function glowGate({
  live,
  signedOffBy,
  preview,
  token,
}: {
  live: boolean;
  signedOffBy: string | null;
  preview: string | null | undefined;
  token: string | null | undefined;
}): GlowGate {
  if (live && signedOffBy && signedOffBy.trim()) return "LIVE";
  if (token && preview && preview === token) return "PREVIEW";
  return "HIDDEN";
}

export function formatNaira(n: number): string {
  return `₦${n.toLocaleString("en-NG")}`;
}

/** "Tuesday 15 December", in Lagos time. */
export function glowClosesLabel(): string {
  return new Date(LYFE_GLOW.closes).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "Africa/Lagos",
  });
}

// ─── Copy ──────────────────────────────────────────────────────────────────
// `confirm` marks a line MedLYFE or the clinical reviewer still has to check.
// The preview shows the mark; the page cannot go live while any remain (see
// the test that guards LYFE_GLOW.live).

export interface GlowLine {
  text: string;
  confirm?: string;
}

/** "Is this for you?": her situation in her own words, then what it can do. */
export const GLOW_USE_CASES: { voice: string; can: string; areas: string; note?: string }[] = [
  {
    voice: "I have a wedding, an owambe or the Christmas party coming up.",
    can: "A fresher, more rested glow for the photographs and the long night after.",
    areas: "Face and neck",
  },
  {
    voice: "My skin looks tired and dull, however much I sleep.",
    can: "Skin can look better hydrated, with more radiance.",
    areas: "Face",
  },
  {
    voice: "Old acne scars still bother me.",
    can: "Paired with microneedling or laser, texture can look smoother over the following weeks.",
    areas: "Face",
  },
  {
    voice: "My neck and hands give my age away.",
    can: "Texture can look smoother and skin better hydrated.",
    areas: "Neck and the back of the hands",
  },
  {
    voice: "I have just had a laser, a peel or microneedling.",
    can: "Recovery can be calmer and feel faster.",
    areas: "Face",
  },
  {
    voice: "My knees and ankles are rough and dry.",
    can: "Texture and hydration only.",
    areas: "Knees and ankles",
    note: "A newer use. Your clinician will advise.",
  },
];

export type GlowIcon = "glow" | "texture" | "lines" | "calm" | "time";

/** "Benefits at a glance". `icon` is a key the page maps to an icon. */
export const GLOW_BENEFITS: (GlowLine & { icon: GlowIcon; label: string })[] = [
  { icon: "glow", label: "Glow and hydration", text: "Skin can look better hydrated, with more glow." },
  { icon: "texture", label: "Smoother texture", text: "Many clients notice smoother-feeling skin over the following weeks." },
  { icon: "lines", label: "Softer-looking fine lines", text: "Fine lines can look softer as the weeks go on." },
  { icon: "calm", label: "Calmer recovery", text: "Recovery can be calmer and feel faster after microneedling or laser." },
  { icon: "time", label: "About an hour", text: "About an hour in clinic.", confirm: "to confirm with MedLYFE" },
];

/** "Where it can be used". Beyond the face is a newer use. */
export const GLOW_AREAS: { name: string; line: string; newer?: boolean }[] = [
  { name: "Face", line: "Texture, hydration and an even-looking glow." },
  { name: "Neck", line: "Smoother-looking texture and hydration.", newer: true },
  { name: "Back of the hands", line: "Hydration and skin quality.", newer: true },
  { name: "Knees", line: "Texture and hydration for dry, rough skin.", newer: true },
  { name: "Ankles", line: "Texture and hydration for dry, rough skin.", newer: true },
];

export const GLOW_AREAS_NOTE =
  "The face is where exosome treatments are most used. Use on the neck, hands, knees and ankles is newer, and your clinician will advise what suits your skin.";

/**
 * Stock placeholder photos until MedLYFE supplies its own, rights-cleared
 * images. Sources and licences: growth/assets/medlyfe-glow-placeholders/
 * LICENCES.md in the Mezo workspace (Unsplash and Pexels licences, checked
 * 1 Dec 2026). The licences forbid implying that anyone pictured endorses
 * MedLYFE, so: never caption a person as a MedLYFE or Mezo client, never
 * present a photo as a treatment result, and never set a testimonial beside
 * a face. Alt text is as recorded in LICENCES.md.
 */
export const GLOW_PHOTOS = {
  /** Leighann Blackwood, Unsplash (OSC6FLeoEOE), Unsplash License. */
  hero: {
    src: "/lyfe/glow/hero-woman-moisturiser-closeup-03.jpg",
    alt: "A woman gently applies moisturiser to her cheek",
  },
  /** Gustavo Fring, Pexels (7446675), Pexels License. */
  clinic: {
    src: "/lyfe/glow/clinic-gloved-hands-facial-black-client-01.jpg",
    alt: "A clinician's gloved hands gently cleanse a client's face during a facial",
  },
  /** Olga Volkovitskaia, Pexels (10819538), Pexels License. */
  detail: {
    src: "/lyfe/glow/detail-serum-dropper-amber-warm-01.jpg",
    alt: "A glass dropper above an amber serum bottle in warm light",
  },
} as const;

/**
 * Testimonials. Real clients only, each with a recorded consent. There are
 * none yet, so the section does not render. Never add a placeholder, an
 * invented quote or a paraphrase here.
 */
export interface GlowTestimonial {
  quote: string;
  /** As the client agreed to be named, e.g. first name and area. */
  attribution: string;
  /** ISO date the client gave consent to publish. */
  consentDate: string;
  /** Where that consent is recorded, e.g. "signed form, MedLYFE file". */
  consentSource: string;
}

export const GLOW_TESTIMONIALS: GlowTestimonial[] = [];

/** Only entries with a quote, a name and a recorded, dated consent are shown. */
export function publishableTestimonials(list: GlowTestimonial[] = GLOW_TESTIMONIALS): GlowTestimonial[] {
  return list.filter(
    (t) =>
      !!t.quote.trim() &&
      !!t.attribution.trim() &&
      !!t.consentSource.trim() &&
      /^\d{4}-\d{2}-\d{2}/.test(t.consentDate) &&
      !Number.isNaN(Date.parse(t.consentDate)),
  );
}

export const GLOW_SESSION: { title: string; body: string; confirm?: string }[] = [
  {
    title: "A short skin check",
    body: "A MedLYFE clinician asks about your skin, your health and any medicines, looks at the area, and confirms the treatment is right for you before anything starts.",
  },
  {
    title: "The treatment",
    body: "Your skin is cleansed and prepared, then the exosome product is applied. Your clinician may pair it with gentle microneedling or laser to help it work into the skin.",
    confirm: "to confirm with MedLYFE",
  },
  {
    title: "Aftercare",
    body: "You leave with simple aftercare advice. Most people go back to their day; if microneedling or laser is used, expect some redness for a day or two.",
    confirm: "to confirm with MedLYFE",
  },
];

/** All of it is for clinical review before the page goes live. */
export const GLOW_NOT_FOR: string[] = [
  "Pregnancy or breastfeeding.",
  "An active skin infection, cold sore or open wound in the area.",
  "A flare of acne, eczema or rosacea in the area.",
  "A history of keloid scarring, if microneedling is planned.",
  "Isotretinoin (Roaccutane) in the last six months.",
  "A bleeding disorder or blood-thinning medicine, if microneedling is planned.",
  "Current cancer treatment.",
  "A known allergy to any ingredient in the product.",
];

export const GLOW_FAQ: { q: string; a: string; confirm?: string }[] = [
  {
    q: "What are exosomes?",
    a: "Exosomes are tiny particles that cells use to pass messages to one another. Skin products made from them are used in aesthetic clinics to support the look of the skin and its recovery after treatments such as microneedling. Your clinician will tell you which product MedLYFE uses and where it comes from.",
    confirm: "product name and source to confirm with MedLYFE",
  },
  {
    q: "When will I see a difference?",
    a: "Many clients notice a fresher, more hydrated look within days, and texture can keep improving over the following weeks. Everyone's skin is different and no result is guaranteed.",
  },
  {
    q: "Is one session enough?",
    a: "One session is a good start for December. If you have longer-term goals, your clinician may suggest more, and you will be told the cost before anything else is booked.",
  },
  {
    q: "How do I book and pay?",
    a: "Booking and payment are on Mezo, our booking partner. After you pay, the MedLYFE team calls you to set your session date in December. If you would like to talk it through first, schedule a discovery call with the MedLYFE team; a call does not hold one of the 10 places.",
    confirm: "call-back time to confirm with MedLYFE",
  },
  {
    q: "What if the clinician says it is not right for me?",
    a: "Your skin is checked before anything is done. If the treatment is not right for you, the team will talk you through your options.",
    confirm: "refund wording to confirm with MedLYFE",
  },
  {
    q: "I have an insider code. How does it work?",
    a: "AGELESS guests have a personal code, and they are welcome to pass it to a friend. Open the link with the code in it, or enter the code at checkout, and the insider price is applied there.",
  },
];

/** Every line still waiting on MedLYFE or the clinical reviewer. */
export function glowPendingConfirms(): string[] {
  return [
    ...(GLOW_PRICE_UNIT.confirm ? [`Price: ${GLOW_PRICE_UNIT.text}`] : []),
    ...(GLOW_BUNDLE_LINE.confirm ? [`Programme: ${GLOW_BUNDLE_LINE.text}`] : []),
    ...GLOW_BENEFITS.filter((b) => b.confirm).map((b) => `Benefit: ${b.label}`),
    ...GLOW_SESSION.filter((s) => s.confirm).map((s) => `Session: ${s.title}`),
    ...GLOW_FAQ.filter((f) => f.confirm).map((f) => `FAQ: ${f.q}`),
  ];
}

// ─── Guest codes (used by scripts/glow-codes.ts) ───────────────────────────

export interface GlowCodeRow {
  name: string;
  email: string;
  phone: string;
  code: string;
  link: string;
}

export const GLOW_CSV_HEADER = "name,email,phone,code,link";

function csvCell(v: string): string {
  return /[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

export function toGlowCsv(rows: GlowCodeRow[]): string {
  return [GLOW_CSV_HEADER, ...rows.map((r) => [r.name, r.email, r.phone, r.code, r.link].map(csvCell).join(","))].join("\n") + "\n";
}

/** Reads what toGlowCsv wrote, quoted cells included. */
export function parseGlowCsv(text: string): GlowCodeRow[] {
  const records: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      records.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  if (cell || row.length) {
    row.push(cell);
    records.push(row);
  }
  const [header, ...body] = records;
  if (!header || header.join(",") !== GLOW_CSV_HEADER) return [];
  return body
    .filter((r) => r.length >= 5 && r[1])
    .map(([name, email, phone, code, link]) => ({ name, email, phone, code, link }));
}

export function glowGuestLink(code: string): string {
  return `${LYFE_GLOW_PAGE_URL}?code=${code}`;
}

/**
 * Gives every guest a code, keeping the code anybody already has. Guests are
 * matched by email, case-insensitively, so re-running after the list changes
 * never reissues a code that has been sent. Rows already in the file but no
 * longer in the guest list are kept, because their code may be in use.
 */
export function assignGlowCodes(
  guests: { name: string; email: string; phone: string }[],
  existing: GlowCodeRow[],
  pick?: (n: number) => number,
): { rows: GlowCodeRow[]; kept: number; issued: number } {
  const byEmail = new Map(existing.map((r) => [r.email.trim().toLowerCase(), r]));
  const used = new Set(existing.map((r) => r.code));
  const rows: GlowCodeRow[] = [...existing];
  const seen = new Set<string>();
  let kept = 0;
  let issued = 0;
  for (const g of guests) {
    const key = g.email.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    if (byEmail.has(key)) {
      kept++;
      continue;
    }
    let code = newGlowCode(pick);
    for (let tries = 0; used.has(code); tries++) {
      if (tries > 1000) throw new Error("could not find an unused code");
      code = newGlowCode(pick);
    }
    used.add(code);
    rows.push({ name: g.name, email: key, phone: g.phone, code, link: glowGuestLink(code) });
    issued++;
  }
  return { rows, kept, issued };
}
