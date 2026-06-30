-- AlterTable
ALTER TABLE "customer_documents" ADD COLUMN     "customDocumentName" TEXT,
ADD COLUMN     "isCompleted" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "isRequired" BOOLEAN NOT NULL DEFAULT true,
ALTER COLUMN "documentValue" DROP NOT NULL;
