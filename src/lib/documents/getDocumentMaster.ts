import { prisma } from "@/db/prisma";
import { seedDocumentMaster } from "./seed";

export async function getDocumentMaster() {
  // Ensure the predefined document types are seeded
  await seedDocumentMaster();

  const activeDocs = await prisma.documentMaster.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" }
  });

  // Reorder so "Others" is at the end
  const othersDoc = activeDocs.find(d => d.name === "Others");
  const regularDocs = activeDocs.filter(d => d.name !== "Others");

  if (othersDoc) {
    return [...regularDocs, othersDoc];
  }
  return regularDocs;
}
