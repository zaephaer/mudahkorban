-- CreateTable
CREATE TABLE "pendaftaran_minat" (
    "id" TEXT NOT NULL,
    "namaPenuh" TEXT NOT NULL,
    "noTelefon" TEXT NOT NULL,
    "pakejPilihan" TEXT NOT NULL,
    "pelanBayaran" TEXT NOT NULL,
    "catatan" TEXT,
    "persetujuanPdpa" BOOLEAN NOT NULL,
    "dihubungiPada" TIMESTAMP(3),
    "dihubungiOleh" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pendaftaran_minat_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "pendaftaran_minat_createdAt_idx" ON "pendaftaran_minat"("createdAt");

-- CreateIndex
CREATE INDEX "pendaftaran_minat_noTelefon_createdAt_idx" ON "pendaftaran_minat"("noTelefon", "createdAt");
