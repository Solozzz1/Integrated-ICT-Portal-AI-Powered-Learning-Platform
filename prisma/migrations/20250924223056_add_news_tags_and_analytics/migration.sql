-- AlterTable
ALTER TABLE "public"."NewsPost" ADD COLUMN     "publishedAt" TIMESTAMP(3),
ADD COLUMN     "tags" TEXT[],
ADD COLUMN     "viewCount" INTEGER NOT NULL DEFAULT 0,
ALTER COLUMN "category" SET DEFAULT 'general';
