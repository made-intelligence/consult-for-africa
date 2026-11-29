/**
 * Who may see staff documents. Engagement letters carry stipends, so the list is
 * deliberately narrow: the staff member themselves, a DIRECTOR or a PARTNER.
 * ADMIN is left out on purpose; the office ADMIN accounts include junior staff
 * whose own letters bar them from staff matters.
 */
export const STAFF_DOCUMENT_MANAGER_ROLES = ["DIRECTOR", "PARTNER"] as const;

export function canManageStaffDocuments(role: string | undefined | null): boolean {
  return !!role && (STAFF_DOCUMENT_MANAGER_ROLES as readonly string[]).includes(role);
}

export function canViewStaffDocument(
  viewer: { id: string; role: string },
  doc: { userId: string },
): boolean {
  return doc.userId === viewer.id || canManageStaffDocuments(viewer.role);
}

export const STAFF_DOCUMENT_MAX_BYTES = 5 * 1024 * 1024;

export const STAFF_DOCUMENT_STATUS_LABEL: Record<string, string> = {
  SIGNED_BY_C4A: "Signed by C4A, awaiting staff signature",
  FULLY_SIGNED: "Signed by both parties",
};

export const STAFF_DOCUMENT_KIND_LABEL: Record<string, string> = {
  ENGAGEMENT_LETTER: "Engagement letter",
  OTHER: "Other",
};
