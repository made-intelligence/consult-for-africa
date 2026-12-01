import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Clock, Droplets, Feather, Leaf, Waves, type LucideIcon } from "lucide-react";
import {
  LYFE_BRAND as C,
  LYFE_BOOKING_DISPLAY,
  LYFE_BOOKING_WHATSAPP,
  MEDLYFE_BRAND as MB,
  MEDLYFE_NAME,
} from "@/lib/lyfe";
import {
  GLOW_AREAS,
  GLOW_AREAS_NOTE,
  GLOW_BENEFITS,
  GLOW_BUNDLE_LINE,
  GLOW_CALL_NOTE,
  GLOW_FAQ,
  GLOW_NOT_FOR,
  GLOW_PHOTOS,
  GLOW_PRICE_UNIT,
  GLOW_SESSION,
  GLOW_USE_CASES,
  LYFE_GLOW,
  formatNaira,
  glowBookUrl,
  glowBundleUrl,
  glowCallUrl,
  glowClosesLabel,
  glowGate,
  glowIsClosed,
  normaliseGlowCode,
  publishableTestimonials,
  type GlowIcon,
} from "@/lib/lyfeGlow";
import { AGELESS_FILMS } from "@/lib/ageless-followup";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "December Glow: exosome skin treatment",
  description:
    "Skin that looks fresh and rested for Christmas. An exosome skin treatment at MedLYFE, Lekki, with 10 places for December.",
  // Out of the index until it is signed off. /lyfe is also disallowed in
  // robots.txt, and the page is in no nav and no sitemap.
  robots: { index: false, follow: false },
};

const display = "var(--lyfe-display), Georgia, serif";
const sans = "var(--lyfe-sans), system-ui, sans-serif";
const ADDRESS = "25 Admiralty Way, Lekki Phase 1, Lagos";

/** Ivory and sand, MedLYFE green as the one accent. Every text pair passes AA. */
const T = {
  ivory: C.ground, // #FAF7F2
  sand: C.groundWarm, // #F3EDE4
  card: "#FFFDF9",
  line: C.line,
  ink: C.ink,
  body: C.body, // 8.0:1 on ivory
  label: C.bronzeDeep, // 5.9:1 on ivory
  green: MB.green,
  greenDeep: MB.greenDeep,
  onGreen: MB.mist, // about 10:1 on green
};

const ICONS: Record<GlowIcon, LucideIcon> = {
  glow: Droplets,
  texture: Waves,
  lines: Feather,
  calm: Leaf,
  time: Clock,
};

/**
 * Motion is a single soft rise on load, and only for people who have not asked their device to reduce motion.
 */
const MOTION_CSS = `
@media (prefers-reduced-motion: no-preference) {
  .glow-rise { animation: glowRise 0.9s cubic-bezier(.2,.7,.2,1) both; }
  .glow-rise-2 { animation-delay: .12s; }
  .glow-rise-3 { animation-delay: .24s; }
}
@keyframes glowRise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
`;

/**
 * December Glow. A landing page and nothing more: checkout, the discovery
 * call, the place count and the insider code check all live on Mezo, so the
 * two actions on this page are links there, carrying the visitor's code if
 * they came with one.
 *
 * Written for Lagos women buying for themselves, who have heard every promise
 * the category makes. So it is quiet: the goal, the situations it suits, what
 * it can do in plain words, who it is not for, the price, and how to book.
 */
export default async function GlowPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string; preview?: string }>;
}) {
  const sp = await searchParams;
  const gate = glowGate({
    live: LYFE_GLOW.live,
    signedOffBy: LYFE_GLOW.signedOffBy,
    preview: sp.preview,
    token: process.env.LYFE_GLOW_PREVIEW_TOKEN,
  });
  if (gate === "HIDDEN") notFound();
  const preview = gate === "PREVIEW";

  const rawCode = sp.code?.trim() || null;
  const code = normaliseGlowCode(rawCode);
  const badCode = !!rawCode && !code;
  const closed = glowIsClosed();
  const closes = glowClosesLabel();
  const list = formatNaira(LYFE_GLOW.listPriceNaira);
  const insider = formatNaira(LYFE_GLOW.insiderPriceNaira);
  const testimonials = publishableTestimonials();
  const askNext = `https://wa.me/${LYFE_BOOKING_WHATSAPP}?text=${encodeURIComponent(
    "Hello MedLYFE, I missed the December Glow places. Please let me know when the next ones open.",
  )}`;

  const confirm = (note?: string) =>
    preview && note ? (
      <span
        className="ml-2 inline-block rounded-full px-2.5 py-0.5 align-middle text-[11px] font-semibold uppercase"
        style={{ background: "#FDE68A", color: "#713F12", letterSpacing: "0.06em", fontFamily: sans }}
      >
        {note}
      </span>
    ) : null;

  /** In the preview, a small note on each stock photo so nobody mistakes it for MedLYFE's own. */
  const placeholderNote = () =>
    preview ? (
      <span
        className="absolute bottom-3 left-3 rounded-full px-2.5 py-1 text-[11px] font-semibold"
        style={{ background: "rgba(255,253,249,0.92)", color: "#713F12", fontFamily: sans }}
      >
        Placeholder photo
      </span>
    ) : null;

  const btn = "inline-flex items-center justify-center rounded-full px-7 py-4 text-[16px] font-semibold text-center";

  /** One button. Disabled in the preview; links out otherwise. */
  const button = (label: string, href: string, style: React.CSSProperties, extra = "") =>
    preview ? (
      <span aria-disabled="true" className={`${btn} ${extra} cursor-not-allowed opacity-60`} style={style} title={`Goes to ${href} once signed off`}>
        {label}
      </span>
    ) : (
      <a href={href} className={`${btn} ${extra} transition-transform duration-200 hover:-translate-y-0.5`} style={style}>
        {label}
      </a>
    );

  /** The pair used everywhere: Book now, then the discovery call. */
  const ctas = (onGreen = false, opts: { full?: boolean; note?: boolean; center?: boolean } = {}) => {
    const { full = false, note = true, center = false } = opts;
    const primary = onGreen ? { background: T.ivory, color: T.greenDeep } : { background: T.green, color: "#FFFFFF" };
    const secondary = onGreen
      ? { background: "transparent", color: "#FFFFFF", border: "1.5px solid rgba(255,255,255,0.85)" }
      : { background: "transparent", color: T.greenDeep, border: `1.5px solid ${T.green}` };
    const w = full ? "w-full" : "";
    return (
      <div className={center ? "flex flex-col items-center" : ""}>
        <div className={`flex ${full ? "gap-2.5" : "flex-wrap gap-3"} ${center ? "justify-center" : ""}`}>
          <div className={full ? "flex-1" : ""}>
            {closed
              ? button("Ask about the next places", askNext, primary, w)
              : button(preview ? "Book now (off in preview)" : "Book now", glowBookUrl(code), primary, w)}
          </div>
          <div className={full ? "flex-1" : ""}>
            {button(full ? "Discovery call" : "Schedule a discovery call", glowCallUrl(code), secondary, w)}
          </div>
        </div>
        {note && (
          <p className={`mt-2.5 text-[14px] ${center ? "text-center" : ""}`} style={{ color: onGreen ? T.onGreen : T.body }}>
            {GLOW_CALL_NOTE}
          </p>
        )}
      </div>
    );
  };

  const price = (onGreen = false) => (
    <div className={onGreen ? "text-center" : ""}>
      {code && (
        <span className="block text-[13px] font-semibold uppercase" style={{ color: onGreen ? MB.lime : T.label, letterSpacing: "0.14em" }}>
          Invited by an AGELESS guest
        </span>
      )}
      <span className="mt-2 block text-[17px] leading-relaxed md:text-[18px]" style={{ color: onGreen ? T.onGreen : T.body }}>
        {code ? (
          <>
            <strong style={{ color: onGreen ? "#FFFFFF" : T.ink }}>Insider price {insider}</strong> (standard price {list}){" "}
            {GLOW_PRICE_UNIT.text}. Your insider price is applied at checkout once your code is checked.
          </>
        ) : (
          <>
            <strong style={{ color: onGreen ? "#FFFFFF" : T.ink }}>{list}</strong> {GLOW_PRICE_UNIT.text}.
          </>
        )}
        {confirm(GLOW_PRICE_UNIT.confirm)}
      </span>
    </div>
  );

  const eyebrow = (text: string) => (
    <p className="text-[12px] font-semibold uppercase" style={{ color: T.label, letterSpacing: "0.18em" }}>
      {text}
    </p>
  );

  const h2 = (text: React.ReactNode) => (
    <h2 className="mt-4 max-w-3xl text-[32px] leading-[1.1] md:text-[46px]" style={{ fontFamily: display, fontWeight: 400, color: T.ink, letterSpacing: "-0.02em" }}>
      {text}
    </h2>
  );

  const softCard = { background: T.card, boxShadow: "0 1px 2px rgba(21,22,26,0.04), 0 10px 30px rgba(21,22,26,0.05)" };

  return (
    <div style={{ background: T.ivory, color: T.body, fontFamily: sans }} className="pb-36 md:pb-0">
      <style dangerouslySetInnerHTML={{ __html: MOTION_CSS }} />

      {preview && (
        <div style={{ background: "#FDE68A" }}>
          <p className="mx-auto w-full max-w-6xl px-5 py-3 text-[14px] font-semibold md:px-10" style={{ color: "#713F12" }}>
            Draft for clinical sign-off. Not public, not indexed, and both buttons are switched off.
          </p>
        </div>
      )}

      {/* ── wordmark ──────────────────────────────────────────────────── */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 pt-6 md:px-10 md:pt-8">
        <span className="text-[20px] leading-none" style={{ color: T.greenDeep }}>
          <span style={{ fontFamily: "Georgia, serif" }}>med</span>
          <span style={{ fontWeight: 800, letterSpacing: "-0.02em" }}>LYFE</span>
        </span>
        <a href={`https://wa.me/${LYFE_BOOKING_WHATSAPP}`} className="text-[14px] font-semibold underline underline-offset-4" style={{ color: T.greenDeep }}>
          {LYFE_BOOKING_DISPLAY}
        </a>
      </header>

      {badCode && (
        <div className="mx-auto mt-6 w-full max-w-6xl px-5 md:px-10">
          <p className="rounded-2xl px-5 py-4 text-[15px] leading-relaxed" style={{ background: T.sand, color: T.ink }}>
            We could not read that insider code, so the standard price is shown. Please check it with the person who
            shared it. You can also enter it at checkout.
          </p>
        </div>
      )}

      {/* ── the goal ──────────────────────────────────────────────────── */}
      <section className="px-5 pb-16 pt-10 md:px-10 md:pb-24 md:pt-16">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-12 md:grid-cols-[1.1fr_0.9fr] md:gap-16">
          <div>
            <div className="glow-rise">{eyebrow("December Glow · Exosome skin treatment")}</div>
            <h1
              className="glow-rise glow-rise-2 mt-5 text-[42px] leading-[1.05] md:text-[66px]"
              style={{ fontFamily: display, fontWeight: 400, color: T.ink, letterSpacing: "-0.025em" }}
            >
              Fresh, rested skin for Christmas, and every party after.
            </h1>
            <p className="glow-rise glow-rise-3 mt-6 max-w-xl text-[17px] leading-relaxed md:text-[19px]" style={{ color: T.body }}>
              An exosome skin treatment with MedLYFE&rsquo;s own clinicians in Lekki. Only {LYFE_GLOW.places} places
              for December, and booking closes on {closes}.
            </p>
            <div className="glow-rise glow-rise-3 mt-7 max-w-xl">{price()}</div>
            <div className="glow-rise glow-rise-3 mt-8 hidden md:block">{ctas()}</div>
            <p className="mt-5 text-[15px]" style={{ color: T.body }}>
              {closed ? "December places are closed." : "Booking, payment and discovery calls are on Mezo, our booking partner."}
            </p>
          </div>

          {/* A licensed stock placeholder (Unsplash License) until MedLYFE's own rights-cleared photograph is supplied. */}
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2rem]" style={{ background: T.sand }}>
            <Image
              src={GLOW_PHOTOS.hero.src}
              alt={GLOW_PHOTOS.hero.alt}
              fill
              priority
              sizes="(min-width: 768px) 45vw, 100vw"
              className="object-cover"
              style={{ objectPosition: "50% 35%" }}
            />
            {placeholderNote()}
          </div>
        </div>
      </section>

      {/* ── is this for you ───────────────────────────────────────────── */}
      <section className="px-5 py-16 md:px-10 md:py-24" style={{ background: T.sand }}>
        <div className="mx-auto w-full max-w-6xl">
          {eyebrow("Is this for you?")}
          {h2("Which of these sounds like you?")}
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 md:gap-5">
            {GLOW_USE_CASES.map((u) => (
              <li key={u.voice} className="flex flex-col rounded-3xl p-7" style={softCard}>
                <p className="text-[21px] leading-snug md:text-[22px]" style={{ fontFamily: display, fontWeight: 400, color: T.ink }}>
                  &ldquo;{u.voice}&rdquo;
                </p>
                <p className="mt-4 flex-1 text-[17px] leading-relaxed" style={{ color: T.body }}>
                  {u.can}
                </p>
                <p className="mt-5 text-[13px] font-semibold uppercase" style={{ color: T.label, letterSpacing: "0.12em" }}>
                  {u.areas}
                </p>
                {u.note && (
                  <p className="mt-1.5 text-[15px]" style={{ color: T.body }}>
                    {u.note}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── testimonials: real, consented clients only; hidden while none ─ */}
      {testimonials.length > 0 && (
        <section className="px-5 py-16 md:px-10 md:py-24">
          <div className="mx-auto w-full max-w-6xl">
            {eyebrow("In their words")}
            {h2("What clients say.")}
            <ul className="mt-10 grid gap-4 md:grid-cols-2 md:gap-5">
              {testimonials.map((t) => (
                <li key={t.quote} className="rounded-3xl p-7" style={softCard}>
                  <blockquote className="text-[19px] leading-relaxed" style={{ fontFamily: display, color: T.ink }}>
                    &ldquo;{t.quote}&rdquo;
                  </blockquote>
                  <p className="mt-4 text-[15px] font-semibold" style={{ color: T.label }}>
                    {t.attribution}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ── benefits at a glance ──────────────────────────────────────── */}
      <section className="px-5 py-16 md:px-10 md:py-24">
        <div className="mx-auto w-full max-w-6xl">
          {eyebrow("Benefits at a glance")}
          {h2("Your skin, looking like you slept well all month.")}
          <ul className="mt-10 grid grid-cols-2 gap-x-5 gap-y-9 md:grid-cols-5">
            {GLOW_BENEFITS.map((b) => {
              const Icon = ICONS[b.icon];
              return (
                <li key={b.label} className="flex flex-col">
                  <span className="inline-flex h-14 w-14 items-center justify-center rounded-full" style={{ background: C.greenTint, color: T.green }}>
                    <Icon aria-hidden size={24} strokeWidth={1.6} />
                  </span>
                  <p className="mt-4 text-[17px] font-semibold" style={{ color: T.ink }}>
                    {b.label}
                  </p>
                  <p className="mt-1.5 text-[16px] leading-relaxed" style={{ color: T.body }}>
                    {b.text}
                    {confirm(b.confirm)}
                  </p>
                </li>
              );
            })}
          </ul>
          <p className="mt-10 text-[15px]" style={{ color: T.body }}>
            Everyone&rsquo;s skin is different, and no result is guaranteed.
          </p>
        </div>
      </section>

      {/* ── where it can be used ──────────────────────────────────────── */}
      <section className="px-5 pb-16 md:px-10 md:pb-24">
        <div className="mx-auto w-full max-w-6xl">
          {eyebrow("Where it can be used")}
          {h2("Five areas, one aim: healthier-looking skin.")}
          <div className="relative mt-10 aspect-[4/3] w-full overflow-hidden rounded-[2rem] md:aspect-[21/8]" style={{ background: T.sand }}>
            <Image
              src={GLOW_PHOTOS.detail.src}
              alt={GLOW_PHOTOS.detail.alt}
              fill
              sizes="(min-width: 1152px) 1152px, 100vw"
              className="object-cover"
              style={{ objectPosition: "50% 40%" }}
            />
            {placeholderNote()}
          </div>
          <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 md:gap-4">
            {GLOW_AREAS.map((a) => (
              <li key={a.name} className="rounded-2xl p-5" style={{ background: T.card, border: `1px solid ${T.line}` }}>
                <p className="text-[19px]" style={{ fontFamily: display, fontWeight: 500, color: T.ink }}>
                  {a.name}
                </p>
                <p className="mt-2 text-[15px] leading-snug" style={{ color: T.body }}>
                  {a.line}
                </p>
                {a.newer && (
                  <p className="mt-3 text-[12px] font-semibold uppercase" style={{ color: T.label, letterSpacing: "0.1em" }}>
                    Newer use
                  </p>
                )}
              </li>
            ))}
          </ul>
          <p className="mt-6 max-w-3xl text-[16px] leading-relaxed" style={{ color: T.body }}>
            {GLOW_AREAS_NOTE}
          </p>
        </div>
      </section>

      {/* ── the session ───────────────────────────────────────────────── */}
      <section className="px-5 py-16 md:px-10 md:py-24" style={{ background: T.sand }}>
        <div className="mx-auto w-full max-w-6xl">
          {eyebrow("Your hour at MedLYFE")}
          {h2("What happens in the session.")}
          <ol className="mt-10 grid gap-4 md:grid-cols-3 md:gap-5">
            {GLOW_SESSION.map((s, i) => (
              <li key={s.title} className="rounded-3xl p-7" style={softCard}>
                <p className="text-[34px] leading-none" style={{ fontFamily: display, fontWeight: 300, color: T.green }}>
                  {i + 1}
                </p>
                <h3 className="mt-5 text-[19px] font-semibold" style={{ color: T.ink }}>
                  {s.title}
                  {confirm(s.confirm)}
                </h3>
                <p className="mt-2.5 text-[17px] leading-relaxed" style={{ color: T.body }}>
                  {s.body}
                </p>
              </li>
            ))}
          </ol>
          <p className="mt-8 text-[16px]" style={{ color: T.body }}>
            At {MEDLYFE_NAME}, {ADDRESS}.
          </p>
          <div className="mt-10 grid gap-6 md:grid-cols-2 md:gap-5">
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl" style={{ background: T.card }}>
              <Image
                src={GLOW_PHOTOS.clinic.src}
                alt={GLOW_PHOTOS.clinic.alt}
                fill
                sizes="(min-width: 1152px) 566px, (min-width: 768px) 50vw, 100vw"
                className="object-cover"
              />
              {placeholderNote()}
            </div>
            {/* MedLYFE's own film. It shows the centre, not this treatment. Click to play, nothing loads until then. */}
            <figure className="m-0">
              <video
                controls
                playsInline
                preload="none"
                poster={AGELESS_FILMS.medlyfe.poster}
                aria-label="Inside MedLYFE, Lekki: a short film of the centre"
                className="w-full rounded-2xl"
                style={{ aspectRatio: "16 / 9", background: "#000" }}
              >
                <source src={AGELESS_FILMS.medlyfe.src} type="video/mp4" />
              </video>
              <figcaption className="mt-3 text-[15px] leading-snug" style={{ color: T.body }}>
                <strong style={{ color: T.ink }}>Inside MedLYFE, Lekki.</strong> A {AGELESS_FILMS.medlyfe.seconds}-second
                look around the centre, from the front desk to the treatment room.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* ── who it is not for ─────────────────────────────────────────── */}
      <section className="px-5 py-16 md:px-10 md:py-24">
        <div className="mx-auto w-full max-w-6xl rounded-[2rem] p-7 md:p-12" style={{ background: C.greenTint }}>
          {eyebrow("Your safety first")}
          <h2 className="mt-4 text-[28px] leading-[1.15] md:text-[38px]" style={{ fontFamily: display, fontWeight: 400, color: T.ink }}>
            Who it is not for.
            {confirm("for clinical review")}
          </h2>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed" style={{ color: T.body }}>
            Please tell us before you book if any of these apply to you. The clinician checks again before anything is
            done, and the final decision is always theirs.
          </p>
          <ul className="mt-8 grid gap-x-10 gap-y-3 md:grid-cols-2">
            {GLOW_NOT_FOR.map((n) => (
              <li key={n} className="flex gap-3 text-[17px] leading-relaxed" style={{ color: T.ink }}>
                <span aria-hidden className="mt-[11px] h-1.5 w-1.5 flex-none rounded-full" style={{ background: T.green }} />
                {n}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── price and places ──────────────────────────────────────────── */}
      <section className="px-5 py-16 md:px-10 md:py-24" style={{ background: T.green }}>
        <div className="mx-auto w-full max-w-3xl text-center">
          <p className="text-[12px] font-semibold uppercase" style={{ color: MB.lime, letterSpacing: "0.18em" }}>
            {closed ? "December" : `Booking closes on ${closes}`}
          </p>
          <h2 className="mt-5 text-[34px] leading-[1.1] md:text-[50px]" style={{ fontFamily: display, fontWeight: 400, color: "#FFFFFF", letterSpacing: "-0.02em" }}>
            {closed ? "December places are closed." : `Only ${LYFE_GLOW.places} places for December.`}
          </h2>
          {closed && (
            <p className="mt-4 text-[17px]" style={{ color: T.onGreen }}>
              Message us and we will tell you when the next places open.
            </p>
          )}
        </div>
        {!closed && (
          <div className="mx-auto mt-10 grid w-full max-w-5xl gap-4 md:grid-cols-2 md:gap-5">
            {[
              {
                name: "Single exosome session",
                priceText: code ? `Insider price ${insider}` : list,
                sub: code ? `Standard price ${list} ${GLOW_PRICE_UNIT.text}. Applied at checkout once your code is checked.` : GLOW_PRICE_UNIT.text,
                subConfirm: GLOW_PRICE_UNIT.confirm,
                body: "One session at MedLYFE, in time for Christmas.",
                href: glowBookUrl(code),
              },
              {
                name: LYFE_GLOW.bundle.name,
                priceText: formatNaira(LYFE_GLOW.bundle.priceNaira),
                sub: GLOW_BUNDLE_LINE.text,
                subConfirm: GLOW_BUNDLE_LINE.confirm,
                body: "For lasting skin quality into the new year, with your clinician guiding each step.",
                href: glowBundleUrl(code),
              },
            ].map((o) => (
              <div key={o.name} className="flex flex-col rounded-3xl p-7 text-left md:p-8" style={{ background: T.card }}>
                <p className="text-[13px] font-semibold uppercase" style={{ color: T.label, letterSpacing: "0.14em" }}>
                  {o.name}
                </p>
                <p className="mt-3 text-[36px] leading-none md:text-[42px]" style={{ fontFamily: display, fontWeight: 400, color: T.ink }}>
                  {o.priceText}
                </p>
                <p className="mt-3 text-[16px] leading-relaxed" style={{ color: T.body }}>
                  {o.sub}
                  {confirm(o.subConfirm)}
                </p>
                <p className="mt-3 flex-1 text-[17px] leading-relaxed" style={{ color: T.ink }}>
                  {o.body}
                </p>
                <div className="mt-6">
                  {button(preview ? "Book now (off in preview)" : "Book now", o.href, { background: T.green, color: "#FFFFFF" }, "w-full")}
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="mx-auto mt-8 w-full max-w-3xl text-center">
          {closed ? ctas(true, { center: true }) : (
            <>
              {button("Schedule a discovery call", glowCallUrl(code), { background: "transparent", color: "#FFFFFF", border: "1.5px solid rgba(255,255,255,0.85)" })}
              <p className="mt-2.5 text-[14px]" style={{ color: T.onGreen }}>
                {GLOW_CALL_NOTE}
              </p>
            </>
          )}
        </div>
      </section>

      {/* ── questions ─────────────────────────────────────────────────── */}
      <section className="px-5 py-16 md:px-10 md:py-24">
        <div className="mx-auto w-full max-w-3xl">
          {eyebrow("Good questions")}
          {h2("Before you book.")}
          <div className="mt-10 space-y-3">
            {GLOW_FAQ.map((f) => (
              <details key={f.q} className="group rounded-2xl px-6 py-5" style={{ background: T.card, border: `1px solid ${T.line}` }}>
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-[17px] font-semibold md:text-[18px]" style={{ color: T.ink }}>
                  <span>
                    {f.q}
                    {confirm(f.confirm)}
                  </span>
                  <span aria-hidden className="mt-0.5 text-[22px] leading-none transition-transform duration-200 group-open:rotate-45" style={{ color: T.green }}>
                    +
                  </span>
                </summary>
                <p className="mt-3 text-[17px] leading-relaxed" style={{ color: T.body }}>
                  {f.a}
                </p>
              </details>
            ))}
          </div>
          <div className="mt-12 hidden md:block">{ctas()}</div>
          <p className="mt-6 text-[16px]" style={{ color: T.body }}>
            Questions first? Call or WhatsApp MedLYFE on{" "}
            <a href={`https://wa.me/${LYFE_BOOKING_WHATSAPP}`} className="font-semibold underline underline-offset-4" style={{ color: T.greenDeep }}>
              {LYFE_BOOKING_DISPLAY}
            </a>
            .
          </p>
        </div>
      </section>

      <footer className="px-5 py-10 md:px-10" style={{ background: T.sand }}>
        <div className="mx-auto w-full max-w-6xl">
          <p className="text-[14px]" style={{ color: T.body }}>
            {MEDLYFE_NAME} &middot; {ADDRESS} &middot; {LYFE_BOOKING_DISPLAY}
          </p>
          <p className="mt-3 max-w-2xl text-[13px] leading-relaxed" style={{ color: T.body }}>
            Nothing on this page is clinical advice, a diagnosis, or a promise of a result. Results differ from person
            to person. Treatment goes ahead only after a MedLYFE clinician has checked it is right for you.
          </p>
        </div>
      </footer>

      {/* ── sticky booking bar, phones only ──────────────────────────── */}
      <div
        className="fixed inset-x-0 bottom-0 z-40 px-4 pt-3 md:hidden"
        style={{
          background: "rgba(250,247,242,0.95)",
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
          borderTop: `1px solid ${T.line}`,
          paddingBottom: "calc(env(safe-area-inset-bottom) + 10px)",
        }}
      >
        <p className="mb-2 text-center text-[13px] font-semibold" style={{ color: T.ink }}>
          {closed
            ? "December places are closed"
            : `${code ? `Insider ${insider}` : list} · ${LYFE_GLOW.places} places · closes ${closes.replace(/^\w+ /, "")}`}
        </p>
        {ctas(false, { full: true, note: false })}
        <p className="mt-1.5 text-center text-[12px]" style={{ color: T.body }}>
          {GLOW_CALL_NOTE}
        </p>
      </div>
    </div>
  );
}
