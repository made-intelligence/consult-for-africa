"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/** Upload a PDF to a staff member's account. Shown to DIRECTOR and PARTNER only. */
export default function StaffDocumentUpload({ staff }: { staff: { id: string; name: string }[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    setError(null);
    const res = await fetch("/api/staff-documents", { method: "POST", body: new FormData(form) });
    setBusy(false);
    if (!res.ok) {
      setError((await res.json().catch(() => ({}))).error ?? "Upload failed.");
      return;
    }
    form.reset();
    router.refresh();
  }

  const field = "w-full rounded-md border border-gray-200 px-3 py-2 text-sm";
  return (
    <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-2">
      <select name="userId" required className={field} defaultValue="">
        <option value="" disabled>Staff member</option>
        {staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>
      <input name="title" required placeholder="Title, e.g. Engagement letter, Senior Analyst" className={field} />
      <select name="kind" className={field} defaultValue="ENGAGEMENT_LETTER">
        <option value="ENGAGEMENT_LETTER">Engagement letter</option>
        <option value="OTHER">Other</option>
      </select>
      <select name="status" className={field} defaultValue="SIGNED_BY_C4A">
        <option value="SIGNED_BY_C4A">Signed by C4A, awaiting staff signature</option>
        <option value="FULLY_SIGNED">Signed by both parties</option>
      </select>
      <label className="text-xs text-gray-500">Effective date
        <input type="date" name="effectiveAt" className={field} />
      </label>
      <label className="text-xs text-gray-500">PDF, up to 5 MB
        <input type="file" name="file" accept="application/pdf" required className={field} />
      </label>
      <div className="sm:col-span-2 flex items-center gap-3">
        <button disabled={busy} className="rounded-md bg-[#0F2744] px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
          {busy ? "Uploading…" : "Add to staff record"}
        </button>
        {error && <span className="text-sm text-red-600">{error}</span>}
      </div>
    </form>
  );
}
