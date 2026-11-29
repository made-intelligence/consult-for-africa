"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FileText } from "lucide-react";
import { STAFF_DOCUMENT_KIND_LABEL, STAFF_DOCUMENT_STATUS_LABEL } from "@/lib/staffDocuments";

export interface StaffDocumentRow {
  id: string;
  title: string;
  kind: string;
  status: string;
  effectiveAt: string | null;
  createdAt: string;
  fileSize: number;
}

/** A list of one person's documents. Managers also get the status and remove buttons. */
export default function StaffDocumentList({ docs, manage }: { docs: StaffDocumentRow[]; manage: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);

  async function act(id: string, method: "PATCH" | "DELETE", body?: object) {
    if (method === "DELETE" && !confirm("Remove this document from the staff record?")) return;
    setBusy(id);
    const res = await fetch(`/api/staff-documents/${id}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    setBusy(null);
    if (!res.ok) alert("That did not work. Please try again.");
    router.refresh();
  }

  if (docs.length === 0) return <p className="text-sm text-gray-400">No documents on file.</p>;

  return (
    <ul className="divide-y divide-gray-100">
      {docs.map((d) => (
        <li key={d.id} className="flex flex-wrap items-center gap-3 py-3">
          <FileText size={16} className="text-gray-400 shrink-0" />
          <div className="min-w-0 flex-1">
            <a href={`/api/staff-documents/${d.id}`} target="_blank" rel="noreferrer" className="text-sm font-medium text-[#0F2744] hover:underline">
              {d.title}
            </a>
            <p className="text-xs text-gray-500">
              {STAFF_DOCUMENT_KIND_LABEL[d.kind] ?? d.kind} · {STAFF_DOCUMENT_STATUS_LABEL[d.status] ?? d.status}
              {d.effectiveAt ? ` · effective ${new Date(d.effectiveAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}` : ""}
            </p>
          </div>
          {manage && (
            <div className="flex gap-2">
              {d.status === "SIGNED_BY_C4A" && (
                <button disabled={busy === d.id} onClick={() => act(d.id, "PATCH", { status: "FULLY_SIGNED" })} className="rounded-md border border-gray-200 px-2.5 py-1 text-xs text-gray-700 hover:bg-gray-50">
                  Mark signed by both
                </button>
              )}
              <button disabled={busy === d.id} onClick={() => act(d.id, "DELETE")} className="rounded-md border border-gray-200 px-2.5 py-1 text-xs text-red-600 hover:bg-red-50">
                Remove
              </button>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
