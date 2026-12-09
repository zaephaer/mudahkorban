-- CreateEnum
CREATE TYPE "JenisTempahan" AS ENUM ('BAHAGIAN', 'SEEKOR');

-- AlterTable
ALTER TABLE "pakej" ADD COLUMN     "bilanganTernakan" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "hargaEkor" DECIMAL(10,2),
ADD COLUMN     "stokEkor" INTEGER;

-- AlterTable
ALTER TABLE "booking" ADD COLUMN     "jenisTempahan" "JenisTempahan" NOT NULL DEFAULT 'BAHAGIAN';

-- Count lembu already opened per grade so the stock counter starts correct.
UPDATE "pakej" p SET "bilanganTernakan" = (SELECT COUNT(*) FROM "ternakan" t WHERE t."pakejId" = p."id");
