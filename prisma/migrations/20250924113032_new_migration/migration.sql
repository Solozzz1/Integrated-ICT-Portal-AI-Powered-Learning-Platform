/*
  Warnings:

  - A unique constraint covering the columns `[slug]` on the table `NewsPost` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `slug` to the `NewsPost` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."ForumPost" ADD COLUMN     "isLocked" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "isPinned" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "public"."ForumReply" ADD COLUMN     "parentId" TEXT;

-- AlterTable
ALTER TABLE "public"."NewsPost" ADD COLUMN     "slug" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "NewsPost_slug_key" ON "public"."NewsPost"("slug");

-- AddForeignKey
ALTER TABLE "public"."ForumReply" ADD CONSTRAINT "ForumReply_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "public"."ForumReply"("id") ON DELETE SET NULL ON UPDATE CASCADE;
