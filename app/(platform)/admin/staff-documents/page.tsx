import { auth } from "@/auth";
import { redirect } from "next/navigation";
import TopBar from "@/components/platform/TopBar";
import { prisma } from "@/lib/prisma";
import { canManageStaffDocuments } from "@/lib/staffDocuments";
import StaffDocumentList from "@/components/platform/staff-documents/StaffDocumentList";
import StaffDocumentUpload from "@/components/platform/staff-documents/StaffDocumentUpload";

export const dynamic = "force-dynamic";

export default async function StaffDocumentsPage() {
  const session = await auth();
  if (!session) redirect("/login");
  if (!canManageStaffDocuments(session.user.role)) redirect("/dashboard");

  const [docs, staff] = await Promise.all([
    prisma.staffDocument.findMany({
      select: {
        id: true, title: true, kind: true, status: true, effectiveAt: true, createdAt: true, fileSize: true,
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: [{ user: { name: "asc" } }, { createdAt: "desc" }],
    }),
    prisma.user.findMany({
      where: { role: { not: "ACADEMY_LEARNER" } },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const byPerson = new Map<string, { name: string; email: string; rows: typeof docs }>();
  for (const d of docs) {
    const g = byPerson.get(d.user.id) ?? { name: d.user.name, email: d.user.email, rows: [] };
    g.rows.push(d);
    byPerson.set(d.user.id, g);
  }
  const awaiting = docs.filter((d) => d.status === "SIGNED_BY_C4A").length;

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <TopBar title="Staff documents" subtitle="Engagement letters on each staff record. Visible to directors, partners and the staff member only." />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="mx-auto max-w-3xl space-y-5">
          <p className="text-sm text-gray-600">
            {docs.length} documents across {byPerson.size} staff. {awaiting} awaiting the staff member&apos;s signature.
          </p>

          {[...byPerson.entries()].map(([id, g]) => (
            <div key={id} className="rounded-xl bg-white p-5" style={{ border: "1px solid #e5eaf0" }}>
              <h2 className="text-sm font-semibold text-gray-900">{g.name}</h2>
              <p className="mb-2 text-xs text-gray-400">{g.email}</p>
              <StaffDocumentList
                manage
                docs={g.rows.map((r) => ({
                  id: r.id, title: r.title, kind: r.kind, status: r.status, fileSize: r.fileSize,
                  effectiveAt: r.effectiveAt?.toISOString() ?? null, createdAt: r.createdAt.toISOString(),
                }))}
              />
            </div>
          ))}

          <div className="rounded-xl bg-white p-5" style={{ border: "1px solid #e5eaf0" }}>
            <h2 className="mb-3 text-sm font-semibold text-gray-900">Add a document</h2>
            <StaffDocumentUpload staff={staff} />
          </div>
        </div>
      </main>
    </div>
  );
}
