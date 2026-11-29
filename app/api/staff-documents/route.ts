import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { canManageStaffDocuments, STAFF_DOCUMENT_MAX_BYTES } from "@/lib/staffDocuments";

export const dynamic = "force-dynamic";

const KINDS = ["ENGAGEMENT_LETTER", "OTHER"] as const;
const STATUSES = ["SIGNED_BY_C4A", "FULLY_SIGNED"] as const;

/** Upload a PDF to a staff member's account. DIRECTOR or PARTNER only. */
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canManageStaffDocuments(session.user.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const form = await req.formData();
  const userId = String(form.get("userId") ?? "");
  const title = String(form.get("title") ?? "").trim();
  const kind = String(form.get("kind") ?? "ENGAGEMENT_LETTER");
  const status = String(form.get("status") ?? "SIGNED_BY_C4A");
  const effective = String(form.get("effectiveAt") ?? "").trim();
  const file = form.get("file");

  if (!userId || !title) return NextResponse.json({ error: "Choose a staff member and give the document a title." }, { status: 400 });
  if (!(KINDS as readonly string[]).includes(kind) || !(STATUSES as readonly string[]).includes(status)) {
    return NextResponse.json({ error: "Invalid kind or status." }, { status: 400 });
  }
  if (!(file instanceof File)) return NextResponse.json({ error: "Attach a PDF." }, { status: 400 });
  if (file.size > STAFF_DOCUMENT_MAX_BYTES) return NextResponse.json({ error: "The file is over 5 MB." }, { status: 400 });

  const bytes = Buffer.from(await file.arrayBuffer());
  if (bytes.subarray(0, 5).toString("latin1") !== "%PDF-") {
    return NextResponse.json({ error: "Only PDF files can be uploaded." }, { status: 400 });
  }

  const owner = await prisma.user.findUnique({ where: { id: userId }, select: { id: true } });
  if (!owner) return NextResponse.json({ error: "Staff member not found." }, { status: 404 });

  const doc = await prisma.staffDocument.create({
    data: {
      userId,
      title,
      kind: kind as (typeof KINDS)[number],
      status: status as (typeof STATUSES)[number],
      effectiveAt: effective ? new Date(effective) : null,
      fileName: file.name || `${title}.pdf`,
      mimeType: "application/pdf",
      fileSize: bytes.length,
      data: bytes,
      uploadedById: session.user.id,
    },
    select: { id: true },
  });
  return NextResponse.json({ id: doc.id });
}
