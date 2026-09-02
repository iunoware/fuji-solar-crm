-- AlterTable
ALTER TABLE "quotation_templates" ADD COLUMN     "customerType" "CustomerType" NOT NULL DEFAULT 'RESIDENTIAL';

-- CreateIndex
CREATE INDEX "quotation_templates_customerType_idx" ON "quotation_templates"("customerType");
