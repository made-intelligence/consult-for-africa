/**
 * December Glow insider codes for AGELESS guests.
 *
 * Read only against the database. Writes two files into docs/ageless/lists/,
 * which is gitignored, both chmod 600:
 *
 *   glow-codes.csv          name,email,phone,code,link   for our own sending
 *   glow-codes-only.txt     one code per line, no personal data, loaded into Mezo
 *
 * Re-running reads the existing CSV first and keeps every code already
 * issued, so a code that has been sent never changes. Prints counts only.
 *
 *   npx tsx --env-file=.env.local scripts/glow-codes.ts
 */
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import path from "path";
import { PrismaClient } from "@prisma/client";
import { assignGlowCodes, parseGlowCsv, toGlowCsv } from "@/lib/lyfeGlow";

const prisma = new PrismaClient();
const DIR = path.resolve(process.cwd(), "docs/ageless/lists");
const CSV = path.join(DIR, "glow-codes.csv");
const TXT = path.join(DIR, "glow-codes-only.txt");

function writePrivate(file: string, body: string) {
  writeFileSync(file, body, { mode: 0o600 });
  chmodSync(file, 0o600);
}

async function main() {
  if (!existsSync(path.join(DIR, ".gitignore"))) {
    throw new Error(`${DIR}/.gitignore is missing; refusing to write personal data where git can see it`);
  }
  mkdirSync(DIR, { recursive: true });

  // AGELESS guests: confirmed (or checked in at the door), excluding the
  // plus-ones whose details a host gave on their behalf.
  const guests = await prisma.lyfeEnquiry.findMany({
    where: {
      intent: "EVENT_RSVP",
      eventStage: { in: ["CONFIRMED", "ATTENDED"] },
      NOT: { consentText: { startsWith: "Details given by" } },
    },
    select: { fullName: true, email: true, phone: true },
    orderBy: { createdAt: "asc" },
  });

  const existing = existsSync(CSV) ? parseGlowCsv(readFileSync(CSV, "utf8")) : [];
  const { rows, kept, issued } = assignGlowCodes(
    guests.map((g) => ({ name: g.fullName, email: g.email, phone: g.phone })),
    existing,
  );

  writePrivate(CSV, toGlowCsv(rows));
  writePrivate(TXT, rows.map((r) => r.code).join("\n") + "\n");

  console.log(`guests found        ${guests.length}`);
  console.log(`codes kept          ${kept}`);
  console.log(`codes newly issued  ${issued}`);
  console.log(`codes in files      ${rows.length}`);
  console.log(`written (600)       docs/ageless/lists/glow-codes.csv, glow-codes-only.txt`);
}

main()
  .catch((err) => {
    console.error(err instanceof Error ? err.message : "failed");
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
