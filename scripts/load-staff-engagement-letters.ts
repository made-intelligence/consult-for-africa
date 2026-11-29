/**
 * Load the four engagement letters Debo signed on 28 Nov 2026 onto each staff
 * member's account. Skips any person who already has an engagement letter on file.
 *
 *   npx tsx --env-file=.env scripts/load-staff-engagement-letters.ts           # dry run
 *   npx tsx --env-file=.env scripts/load-staff-engagement-letters.ts --apply
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { prisma } from "@/lib/prisma";

const DIR = "/Users/debo/Downloads/New Folder With Items/Signed by C4A";
const LETTERS = [
  { userId: "cmtx00rvv0000wqbtbp68pe4f", title: "Engagement letter, Administrative Associate (NYSC)", effectiveAt: "2026-09-01", file: "Abigail Oladejo Administrative Associate Engagement Letter (Signed by C4A).pdf" },
  { userId: "cmvtv7u0w0000grgh0n7ov1dc", title: "Engagement letter, Graduate Intern", effectiveAt: "2026-10-01", file: "Favour Aina Graduate Intern Engagement (Signed by C4A).pdf" },
  { userId: "cmmuyd8nz000a5av986ac7my3", title: "Engagement letter, Senior Analyst", effectiveAt: "2026-11-01", file: "Gidado Suleiman Letter of Engagement (Signed by C4A).pdf" },
  { userId: "cmvtv7zyp0000q49re8gtrxfo", title: "Engagement letter, Junior Analyst (NYSC)", effectiveAt: "2026-08-01", file: "Ruth Oladejo Junior Analyst Engagement Letter (Signed by C4A).pdf" },
];

async function main() {
  const apply = process.argv.includes("--apply");
  const debo = await prisma.user.findFirst({ where: { role: "PARTNER", name: { contains: "Odulana" } }, select: { id: true } });
  for (const l of LETTERS) {
    const existing = await prisma.staffDocument.count({ where: { userId: l.userId, kind: "ENGAGEMENT_LETTER" } });
    if (existing) { console.log("skip, already on file:", l.file); continue; }
    const data = readFileSync(join(DIR, l.file));
    console.log(`${apply ? "load" : "would load"}: ${l.file} (${Math.round(data.length / 1024)} KB)`);
    if (!apply) continue;
    await prisma.staffDocument.create({
      data: {
        userId: l.userId, title: l.title, kind: "ENGAGEMENT_LETTER", status: "SIGNED_BY_C4A",
        effectiveAt: new Date(l.effectiveAt), fileName: l.file.replace(" (Signed by C4A)", " - signed"),
        mimeType: "application/pdf", fileSize: data.length, data, uploadedById: debo?.id ?? null,
      },
    });
  }
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
