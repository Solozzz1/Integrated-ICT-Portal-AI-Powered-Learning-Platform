-- CreateTable
CREATE TABLE "public"."StudyGroupChatMessage" (
    "id" TEXT NOT NULL,
    "studyGroupId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StudyGroupChatMessage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "StudyGroupChatMessage_studyGroupId_idx" ON "public"."StudyGroupChatMessage"("studyGroupId");

-- CreateIndex
CREATE INDEX "StudyGroupChatMessage_userId_idx" ON "public"."StudyGroupChatMessage"("userId");

-- AddForeignKey
ALTER TABLE "public"."StudyGroupChatMessage" ADD CONSTRAINT "StudyGroupChatMessage_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
