import { prisma } from "@/db/prisma";
import { getCustomerDocuments } from "./getCustomerDocuments";

interface AssignDocumentsInput {
  customerId: string;
  documents: string[]; // List of predefined DocumentMaster IDs
  customDocuments?: string[]; // List of custom document names (strings)
}

export async function assignDocuments(input: AssignDocumentsInput) {
  const { customerId, documents, customDocuments = [] } = input;

  // 1. Find the DocumentMaster record for "Others"
  const othersMaster = await prisma.documentMaster.findFirst({
    where: { name: "Others" }
  });

  if (!othersMaster) {
    throw new Error("Others document master record not found. Please run seed first.");
  }

  // 2. Fetch current customer documents
  const existingDocs = await prisma.customerDocument.findMany({
    where: { customerId }
  });

  // Collect standard predefined document IDs to keep
  const keepPredefinedIds = new Set(documents);
  // Collect custom document names to keep
  const keepCustomNames = new Set(customDocuments);

  // 3. Determine which existing documents should be deleted
  const toDeleteIds: string[] = [];
  existingDocs.forEach(cd => {
    if (cd.documentId === othersMaster.id) {
      // If it's a custom document, check if its name (remarks) is in customDocuments
      if (!cd.remarks || !keepCustomNames.has(cd.remarks)) {
        toDeleteIds.push(cd.id);
      }
    } else {
      // If it's a predefined document, check if its documentId is in documents
      if (!keepPredefinedIds.has(cd.documentId)) {
        toDeleteIds.push(cd.id);
      }
    }
  });

  // Delete unchecked documents
  if (toDeleteIds.length > 0) {
    await prisma.customerDocument.deleteMany({
      where: { id: { in: toDeleteIds } }
    });
  }

  // 4. Create standard predefined documents that don't exist yet
  for (const docId of documents) {
    const exists = existingDocs.some(cd => cd.documentId === docId);
    if (!exists) {
      await prisma.customerDocument.create({
        data: {
          customerId,
          documentId: docId,
          documentValue: ""
        }
      });
    }
  }

  // 5. Create custom documents that don't exist yet
  for (const customName of customDocuments) {
    const exists = existingDocs.some(
      cd => cd.documentId === othersMaster.id && cd.remarks === customName
    );
    if (!exists) {
      await prisma.customerDocument.create({
        data: {
          customerId,
          documentId: othersMaster.id,
          documentValue: "",
          remarks: customName
        }
      });
    }
  }

  // 6. Update Customer updatedAt field to reflect changes
  await prisma.customer.update({
    where: { id: customerId },
    data: { updatedAt: new Date() }
  });

  // 7. Return the updated checklist for the drawer
  return getCustomerDocuments(customerId);
}
