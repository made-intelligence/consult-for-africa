import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { canManageStaffDocuments, canViewStaffDocument } from "@/lib/staffDocuments";

export const dynamic = "force-dynamic";

/** Streams a staff document to its owner, a DIRECTOR or a PARTNER. Anyone else gets 404. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const doc = await prisma.staffDocument.findUnique({
    where: { id },
    select: { userId: true, fileName: true, mimeType: true, data: true },
  });
  if (!doc || !canViewStaffDocument({ id: session.user.id, role: session.user.role }, doc)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(doc.data), {
    headers: {
      "Content-Type": doc.mimeType,
      "Content-Disposition": `inline; filename="${doc.fileName.replace(/"/g, "")}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

/** Mark a letter as signed by both parties, or remove it. DIRECTOR or PARTNER only. */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canManageStaffDocuments(session.user.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  if (body.status !== "FULLY_SIGNED" && body.status !== "SIGNED_BY_C4A") {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }
  await prisma.staffDocument.update({ where: { id }, data: { status: body.status } });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canManageStaffDocuments(session.user.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  await prisma.staffDocument.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
