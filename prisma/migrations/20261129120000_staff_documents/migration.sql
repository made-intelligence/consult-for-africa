-- Staff documents: engagement letters linked to the staff member's account.
CREATE TYPE "StaffDocumentKind" AS ENUM ('ENGAGEMENT_LETTER', 'OTHER');
CREATE TYPE "StaffDocumentStatus" AS ENUM ('SIGNED_BY_C4A', 'FULLY_SIGNED');

CREATE TABLE "StaffDocument" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "kind" "StaffDocumentKind" NOT NULL DEFAULT 'ENGAGEMENT_LETTER',
    "status" "StaffDocumentStatus" NOT NULL DEFAULT 'SIGNED_BY_C4A',
    "effectiveAt" TIMESTAMP(3),
    "fileName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL DEFAULT 'application/pdf',
    "fileSize" INTEGER NOT NULL,
    "data" BYTEA NOT NULL,
    "uploadedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "StaffDocument_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "StaffDocument_userId_idx" ON "StaffDocument"("userId");

ALTER TABLE "StaffDocument" ADD CONSTRAINT "StaffDocument_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "StaffDocument" ADD CONSTRAINT "StaffDocument_uploadedById_fkey" FOREIGN KEY ("uploadedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
