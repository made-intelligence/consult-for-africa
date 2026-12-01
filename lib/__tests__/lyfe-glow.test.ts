import { statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  GLOW_AREAS,
  GLOW_AREAS_NOTE,
  GLOW_BENEFITS,
  GLOW_CALL_NOTE,
  GLOW_CODE_ALPHABET,
  GLOW_FAQ,
  GLOW_NOT_FOR,
  GLOW_PHOTOS,
  GLOW_PRICE_UNIT,
  GLOW_SESSION,
  GLOW_TESTIMONIALS,
  GLOW_USE_CASES,
  LYFE_GLOW,
  assignGlowCodes,
  formatNaira,
  glowBookUrl,
  glowBundleUrl,
  glowCallUrl,
  publishableTestimonials,
  GLOW_BUNDLE_LINE,
  glowGate,
  glowIsClosed,
  glowPendingConfirms,
  isGlowCodeShape,
  newGlowCode,
  normaliseGlowCode,
  parseGlowCsv,
  toGlowCsv,
} from "@/lib/lyfeGlow";

describe("December Glow config", () => {
  it("holds the agreed numbers", () => {
    expect(LYFE_GLOW.listPriceNaira).toBe(500_000);
    expect(LYFE_GLOW.insiderPriceNaira).toBe(350_000);
    expect(LYFE_GLOW.places).toBe(10);
    expect(LYFE_GLOW.bookUrl).toBe("https://mezohealth.com/treatments/exosome-skin-treatment");
    expect(formatNaira(LYFE_GLOW.listPriceNaira)).toBe("₦500,000");
  });

  it("cannot go live with unconfirmed copy or without a named reviewer", () => {
    if (LYFE_GLOW.live) {
      expect(LYFE_GLOW.signedOffBy).toBeTruthy();
      expect(glowPendingConfirms()).toEqual([]);
    }
  });
});

describe("codes", () => {
  it("uses an unambiguous alphabet", () => {
    expect(GLOW_CODE_ALPHABET).toHaveLength(32);
    for (const bad of ["0", "O", "1", "I"]) expect(GLOW_CODE_ALPHABET).not.toContain(bad);
  });

  it("generates six-character codes from the alphabet", () => {
    for (let i = 0; i < 200; i++) {
      const c = newGlowCode();
      expect(c).toHaveLength(6);
      expect(isGlowCodeShape(c)).toBe(true);
    }
  });

  it("normalises case, spaces and dashes, and rejects anything else", () => {
    expect(normaliseGlowCode("abc-23z")).toBe("ABC23Z");
    expect(normaliseGlowCode(" AB C2 3Z ")).toBe("ABC23Z");
    expect(normaliseGlowCode("ABC10Z")).toBeNull(); // 1 and 0 are not in the alphabet
    expect(normaliseGlowCode("ABCDE")).toBeNull();
    expect(normaliseGlowCode("ABCDEFG")).toBeNull();
    expect(normaliseGlowCode("<script>")).toBeNull();
    expect(normaliseGlowCode(null)).toBeNull();
  });

  it("keeps existing codes on re-run and issues unique codes to new guests", () => {
    const first = assignGlowCodes(
      [
        { name: "A Guest", email: "a@x.com", phone: "+2348000000001" },
        { name: "B Guest", email: "b@x.com", phone: "+2348000000002" },
      ],
      [],
    );
    expect(first.issued).toBe(2);
    const reread = parseGlowCsv(toGlowCsv(first.rows));
    expect(reread).toEqual(first.rows);

    const second = assignGlowCodes(
      [
        { name: "A Guest", email: "A@X.com", phone: "+2348000000001" },
        { name: "C Guest", email: "c@x.com", phone: "+2348000000003" },
      ],
      reread,
    );
    expect(second.kept).toBe(1);
    expect(second.issued).toBe(1);
    expect(second.rows).toHaveLength(3); // B is kept even though no longer listed
    expect(second.rows.find((r) => r.email === "a@x.com")?.code).toBe(first.rows[0].code);
    expect(new Set(second.rows.map((r) => r.code)).size).toBe(3);
  });

  it("re-rolls a code that collides", () => {
    // First code all "A" (taken), then all "B".
    let calls = 0;
    const pick = () => (calls++ < 6 ? 0 : 1);
    const { rows } = assignGlowCodes(
      [{ name: "N", email: "n@x.com", phone: "1" }],
      [{ name: "E", email: "e@x.com", phone: "2", code: "AAAAAA", link: "x" }],
      pick,
    );
    expect(rows[1].code).toBe("BBBBBB");
  });

  it("round-trips names with commas and quotes", () => {
    const rows = [{ name: 'Adaeze "Ada", Okafor', email: "a@x.com", phone: "1", code: "ABCDEF", link: "l" }];
    expect(parseGlowCsv(toGlowCsv(rows))).toEqual(rows);
  });
});

describe("the two Mezo links", () => {
  it("links to Mezo's booking, programme and discovery-call pages with no code by default", () => {
    expect(glowBookUrl(null)).toBe(`${LYFE_GLOW.bookUrl}#book`);
    expect(glowBundleUrl(null)).toBe(`${LYFE_GLOW.bookUrl}#bundle`);
    expect(glowCallUrl(null)).toBe("https://mezohealth.com/call/medlyfe?ref=glow");
  });

  it("passes a code through to all three, for checking on Mezo", () => {
    expect(glowBookUrl("ABC23Z")).toBe(`${LYFE_GLOW.bookUrl}?code=ABC23Z#book`);
    expect(glowBundleUrl("ABC23Z")).toBe(`${LYFE_GLOW.bookUrl}?code=ABC23Z#bundle`);
    expect(glowCallUrl("ABC23Z")).toBe("https://mezohealth.com/call/medlyfe?ref=glow&code=ABC23Z");
  });

  it("prices the programme at the agreed figure", () => {
    expect(formatNaira(LYFE_GLOW.bundle.priceNaira)).toBe("₦1,300,000");
  });

  it("only ever passes a normalised code, so nothing else reaches the URL", () => {
    expect(glowBookUrl(normaliseGlowCode("abc23z"))).toBe(`${LYFE_GLOW.bookUrl}?code=ABC23Z#book`);
    expect(glowBookUrl(normaliseGlowCode("x\"><script>"))).toBe(`${LYFE_GLOW.bookUrl}#book`);
  });
});

describe("testimonials", () => {
  it("ships with none, so the section is hidden", () => {
    expect(GLOW_TESTIMONIALS).toEqual([]);
    expect(publishableTestimonials()).toEqual([]);
  });

  it("drops any entry without a dated, sourced consent", () => {
    const ok = { quote: "Q", attribution: "A", consentDate: "2026-12-20", consentSource: "signed form" };
    expect(
      publishableTestimonials([
        ok,
        { ...ok, consentDate: "" },
        { ...ok, consentDate: "soon" },
        { ...ok, consentSource: " " },
        { ...ok, quote: "" },
      ]),
    ).toEqual([ok]);
  });
});

describe("copy rules", () => {
  const all = JSON.stringify([
    GLOW_BENEFITS,
    GLOW_USE_CASES,
    GLOW_AREAS,
    GLOW_AREAS_NOTE,
    GLOW_SESSION,
    GLOW_NOT_FOR,
    GLOW_FAQ,
    GLOW_PRICE_UNIT,
    GLOW_CALL_NOTE,
    GLOW_BUNDLE_LINE,
    LYFE_GLOW.bundle.name,
    LYFE_GLOW.name,
  ]);

  it("makes no medical or lightening claims", () => {
    expect(all).not.toMatch(/lighten|whiten|bleach|erase|revers|cure|regenerat|guaranteed result|anti-?ageing/i);
  });

  it("uses no save or was-price framing", () => {
    expect(all).not.toMatch(/\bsave\b|\bwas ₦|\bdiscount|\boff\b/i);
  });

  it("uses no em dashes and no exclamation marks", () => {
    expect(all).not.toContain("—");
    expect(all).not.toContain("!");
  });

  it("has six use cases and five areas", () => {
    expect(GLOW_USE_CASES).toHaveLength(6);
    expect(GLOW_AREAS.map((a) => a.name)).toEqual(["Face", "Neck", "Back of the hands", "Knees", "Ankles"]);
    expect(GLOW_BENEFITS).toHaveLength(5);
  });
});

describe("close date", () => {
  it("is open before 15 December 23:59 Lagos time and closed after", () => {
    expect(glowIsClosed(new Date("2026-12-01T12:00:00+01:00"))).toBe(false);
    expect(glowIsClosed(new Date("2026-12-15T23:58:59+01:00"))).toBe(false);
    expect(glowIsClosed(new Date("2026-12-16T00:00:00+01:00"))).toBe(true);
  });
});

describe("sign-off gate", () => {
  const token = "s3cret-token";
  it("hides the page from everyone without the token while not live", () => {
    expect(glowGate({ live: false, signedOffBy: null, preview: undefined, token })).toBe("HIDDEN");
    expect(glowGate({ live: false, signedOffBy: null, preview: "wrong", token })).toBe("HIDDEN");
  });
  it("shows the preview with the right token", () => {
    expect(glowGate({ live: false, signedOffBy: null, preview: token, token })).toBe("PREVIEW");
  });
  it("never previews when no token is configured", () => {
    expect(glowGate({ live: false, signedOffBy: null, preview: "", token: undefined })).toBe("HIDDEN");
    expect(glowGate({ live: false, signedOffBy: null, preview: undefined, token: "" })).toBe("HIDDEN");
  });
  it("needs both live and a named reviewer to go public", () => {
    expect(glowGate({ live: true, signedOffBy: null, preview: undefined, token })).toBe("HIDDEN");
    expect(glowGate({ live: true, signedOffBy: "  ", preview: undefined, token })).toBe("HIDDEN");
    expect(glowGate({ live: true, signedOffBy: "Dr A", preview: undefined, token })).toBe("LIVE");
  });
  it("is not live today", () => {
    expect(glowGate({ live: LYFE_GLOW.live, signedOffBy: LYFE_GLOW.signedOffBy, preview: undefined, token })).toBe("HIDDEN");
  });
});

describe("December Glow placeholder photos", () => {
  it("ships each photo under 300 KB, with alt text, and never the neck photo", () => {
    for (const p of Object.values(GLOW_PHOTOS)) {
      expect(p.src.startsWith("/lyfe/glow/")).toBe(true);
      expect(p.src).not.toMatch(/neck/);
      expect(p.alt.length).toBeGreaterThan(10);
      expect(statSync(join(process.cwd(), "public", p.src)).size).toBeLessThan(300 * 1024);
    }
  });
});
