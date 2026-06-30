import { prisma } from "@/db/prisma";
import { DocumentInputType } from "@prisma/client";

const PREDEFINED_DOCS = [
  "EB Service Connection Number",
  "Property Owner Name",
  "Client Name",
  "Bank Account Details",
  "Aadhaar Number",
  "Property Tax Details",
  "Others"
];

export async function seedDocumentMaster() {
  for (const name of PREDEFINED_DOCS) {
    const existing = await prisma.documentMaster.findFirst({
      where: { name }
    });

    if (!existing) {
      await prisma.documentMaster.create({
        data: {
          name,
          inputType: DocumentInputType.TEXT,
          isRequired: false,
          isActive: true
        }
      });
    }
  }
}
