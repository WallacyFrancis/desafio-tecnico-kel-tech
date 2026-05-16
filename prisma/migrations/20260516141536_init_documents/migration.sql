-- CreateEnum
CREATE TYPE "DocumentStatus" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED');

-- CreateTable
CREATE TABLE "documents" (
    "id" UUID NOT NULL,
    "filename" VARCHAR(512) NOT NULL,
    "status" "DocumentStatus" NOT NULL DEFAULT 'PENDING',
    "raw_text" TEXT,
    "extracted_patterns" JSONB NOT NULL DEFAULT '{}',
    "xml_data" JSONB,
    "xml_imported_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "documents_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "idx_documents_status" ON "documents"("status");

-- CreateIndex
CREATE INDEX "idx_documents_created_at" ON "documents"("created_at" DESC);

-- CreateIndex
CREATE INDEX "idx_documents_extracted_patterns" ON "documents" USING GIN ("extracted_patterns");
