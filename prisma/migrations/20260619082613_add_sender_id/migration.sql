-- AlterTable
ALTER TABLE "messages" ADD COLUMN     "senderId" TEXT;

-- CreateIndex
CREATE INDEX "messages_senderId_idx" ON "messages"("senderId");
