-- CreateEnum
CREATE TYPE "StatusTernakan" AS ENUM ('DIBUKA', 'PENUH', 'DIPERUNTUKKAN', 'SELESAI');

-- CreateEnum
CREATE TYPE "StatusTempahan" AS ENUM ('DITERIMA', 'BAYARAN_DITERIMA', 'PENYEDIAAN_TERNAKAN', 'HARI_KORBAN', 'SELESAI', 'DIBATALKAN');

-- CreateEnum
CREATE TYPE "KaedahBayaran" AS ENUM ('FPX', 'KAD', 'EWALLET', 'PINDAHAN_MANUAL');

-- CreateEnum
CREATE TYPE "StatusBayaran" AS ENUM ('PENDING', 'DALAM_PROSES', 'BERJAYA', 'GAGAL', 'DIBAYAR_BALIK');

-- CreateEnum
CREATE TYPE "StatusPenyertaan" AS ENUM ('AKTIF', 'SELESAI', 'DIBATALKAN');

-- CreateTable
CREATE TABLE "pengguna" (
    "id" TEXT NOT NULL,
    "namaPenuh" TEXT NOT NULL,
    "noKadPengenalan" TEXT NOT NULL,
    "noTelefon" TEXT NOT NULL,
    "emel" TEXT NOT NULL,
    "alamatPenuh" TEXT,
    "negeri" TEXT,
    "bandarDaerah" TEXT,
    "poskod" TEXT,
    "isStaffPijm" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pengguna_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pakej" (
    "id" TEXT NOT NULL,
    "namaGred" TEXT NOT NULL,
    "tahunProgram" TEXT NOT NULL,
    "beratMinKg" INTEGER,
    "beratMaxKg" INTEGER,
    "harga" DECIMAL(10,2) NOT NULL,
    "ansuranBulanan" DECIMAL(10,2),
    "bilanganBulanAnsuran" INTEGER NOT NULL DEFAULT 10,
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pakej_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ternakan" (
    "id" TEXT NOT NULL,
    "pakejId" TEXT NOT NULL,
    "jenis" TEXT NOT NULL DEFAULT 'Lembu',
    "kodTernakan" TEXT,
    "bahagianTerjual" INTEGER NOT NULL DEFAULT 0,
    "bahagianMaksimum" INTEGER NOT NULL DEFAULT 7,
    "status" "StatusTernakan" NOT NULL DEFAULT 'DIBUKA',
    "anggaranBeratMinKg" INTEGER,
    "anggaranBeratMaxKg" INTEGER,
    "beratSebenarKg" INTEGER,
    "tarikhKorban" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ternakan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "booking" (
    "id" TEXT NOT NULL,
    "noTempahan" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "pakejId" TEXT NOT NULL,
    "tahunProgram" TEXT NOT NULL,
    "jumlahBahagian" INTEGER NOT NULL,
    "jumlahHarga" DECIMAL(10,2) NOT NULL,
    "pilihanAgihan" TEXT NOT NULL,
    "status" "StatusTempahan" NOT NULL DEFAULT 'DITERIMA',
    "catatan" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "booking_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "peruntukan_bahagian" (
    "id" TEXT NOT NULL,
    "bookingId" TEXT NOT NULL,
    "ternakanId" TEXT NOT NULL,
    "bilanganBahagian" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "peruntukan_bahagian_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "peserta_korban" (
    "id" TEXT NOT NULL,
    "bookingId" TEXT NOT NULL,
    "namaPeserta" TEXT NOT NULL,
    "untukSiapa" TEXT,
    "niatKorban" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "peserta_korban_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "e_sijil" (
    "id" TEXT NOT NULL,
    "pesertaId" TEXT NOT NULL,
    "noSijil" TEXT NOT NULL,
    "tarikhKeluar" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "urlPdf" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "e_sijil_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payment" (
    "id" TEXT NOT NULL,
    "bookingId" TEXT NOT NULL,
    "kaedahBayaran" "KaedahBayaran" NOT NULL,
    "bulanKe" INTEGER,
    "jumlah" DECIMAL(10,2) NOT NULL,
    "status" "StatusBayaran" NOT NULL DEFAULT 'PENDING',
    "rujukanPembayaran" TEXT,
    "tarikh" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invois" (
    "id" TEXT NOT NULL,
    "bookingId" TEXT NOT NULL,
    "noInvoisIfca" TEXT NOT NULL,
    "status" TEXT,
    "jumlah" DECIMAL(10,2) NOT NULL,
    "tarikhInvois" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "urlPdf" TEXT,

    CONSTRAINT "invois_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "penyertaan_prihatin" (
    "id" TEXT NOT NULL,
    "noPenyertaan" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "tahunProgram" TEXT NOT NULL,
    "jumlahBulanan" DECIMAL(10,2) NOT NULL DEFAULT 60,
    "bilanganBulan" INTEGER NOT NULL DEFAULT 10,
    "status" "StatusPenyertaan" NOT NULL DEFAULT 'AKTIF',
    "tarikhMula" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "penyertaan_prihatin_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "prihatin_payment" (
    "id" TEXT NOT NULL,
    "penyertaanId" TEXT NOT NULL,
    "bulanKe" INTEGER NOT NULL,
    "jumlah" DECIMAL(10,2) NOT NULL,
    "status" "StatusBayaran" NOT NULL DEFAULT 'PENDING',
    "tarikh" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "prihatin_payment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "pengguna_noKadPengenalan_key" ON "pengguna"("noKadPengenalan");

-- CreateIndex
CREATE UNIQUE INDEX "pengguna_emel_key" ON "pengguna"("emel");

-- CreateIndex
CREATE UNIQUE INDEX "ternakan_kodTernakan_key" ON "ternakan"("kodTernakan");

-- CreateIndex
CREATE UNIQUE INDEX "booking_noTempahan_key" ON "booking"("noTempahan");

-- CreateIndex
CREATE UNIQUE INDEX "e_sijil_pesertaId_key" ON "e_sijil"("pesertaId");

-- CreateIndex
CREATE UNIQUE INDEX "e_sijil_noSijil_key" ON "e_sijil"("noSijil");

-- CreateIndex
CREATE UNIQUE INDEX "invois_bookingId_key" ON "invois"("bookingId");

-- CreateIndex
CREATE UNIQUE INDEX "invois_noInvoisIfca_key" ON "invois"("noInvoisIfca");

-- CreateIndex
CREATE UNIQUE INDEX "penyertaan_prihatin_noPenyertaan_key" ON "penyertaan_prihatin"("noPenyertaan");

-- AddForeignKey
ALTER TABLE "ternakan" ADD CONSTRAINT "ternakan_pakejId_fkey" FOREIGN KEY ("pakejId") REFERENCES "pakej"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking" ADD CONSTRAINT "booking_userId_fkey" FOREIGN KEY ("userId") REFERENCES "pengguna"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking" ADD CONSTRAINT "booking_pakejId_fkey" FOREIGN KEY ("pakejId") REFERENCES "pakej"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "peruntukan_bahagian" ADD CONSTRAINT "peruntukan_bahagian_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "booking"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "peruntukan_bahagian" ADD CONSTRAINT "peruntukan_bahagian_ternakanId_fkey" FOREIGN KEY ("ternakanId") REFERENCES "ternakan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "peserta_korban" ADD CONSTRAINT "peserta_korban_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "booking"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "e_sijil" ADD CONSTRAINT "e_sijil_pesertaId_fkey" FOREIGN KEY ("pesertaId") REFERENCES "peserta_korban"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment" ADD CONSTRAINT "payment_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "booking"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invois" ADD CONSTRAINT "invois_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "booking"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "penyertaan_prihatin" ADD CONSTRAINT "penyertaan_prihatin_userId_fkey" FOREIGN KEY ("userId") REFERENCES "pengguna"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "prihatin_payment" ADD CONSTRAINT "prihatin_payment_penyertaanId_fkey" FOREIGN KEY ("penyertaanId") REFERENCES "penyertaan_prihatin"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
