import { prisma } from "@/db/prisma";
import { getCustomerDocuments } from "./getCustomerDocuments";

interface UpdateCustomerDocumentInput {
  documentId: string; // The CustomerDocument.id
  documentValue: string;
  remarks?: string;
}

export async function updateCustomerDocument(input: UpdateCustomerDocumentInput) {
  const { documentId, documentValue, remarks } = input;
  console.log("[DB Service] updateCustomerDocument input parameters:", { documentId, documentValue, remarks });

  // 1. Fetch current customer document to find the customerId
  const currentDoc = await prisma.customerDocument.findUnique({
    where: { id: documentId },
    include: {
      document: true
    }
  });

  if (!currentDoc) {
    console.error(`[DB Service] Error: Customer document not found in database for ID: "${documentId}"`);
    throw new Error("Customer document record not found");
  }
  console.log("[DB Service] Found existing customer document row:", JSON.stringify(currentDoc));

  // 2. Perform the update
  const dataToUpdate: any = {
    documentValue: documentValue,
    updatedAt: new Date()
  };

  // If standard document, allow updating remarks.
  // For "Others" document, we preserve the remarks since it holds the custom name.
  if (remarks !== undefined && currentDoc.document.name !== "Others") {
    dataToUpdate.remarks = remarks;
  }
  
  console.log(`[DB Service] Updating CustomerDocument ID: "${documentId}" with data:`, JSON.stringify(dataToUpdate));
  const updatedDoc = await prisma.customerDocument.update({
    where: { id: documentId },
    data: dataToUpdate
  });
  console.log("[DB Service] Prisma update output:", JSON.stringify(updatedDoc));

  // 3. Immediately fetch from PostgreSQL to verify persistence
  console.log(`[DB Service] Verifying Postgres persistence for CustomerDocument ID: "${documentId}"`);
  const verifyDoc = await prisma.customerDocument.findUnique({
    where: { id: documentId }
  });

  console.log("[DB Service] Verification fetch result from database:", JSON.stringify(verifyDoc));
  
  if (!verifyDoc) {
    console.error("[DB Service] Verification failed: row no longer exists in database");
    throw new Error("Database write verification failed: document row was deleted or is missing.");
  }
  
  if (verifyDoc.documentValue !== documentValue) {
    console.error(`[DB Service] Verification failed: database value is "${verifyDoc.documentValue}" but expected "${documentValue}"`);
    throw new Error("Database write verification failed: updated value not persisted in PostgreSQL database.");
  }
  console.log("[DB Service] Verification succeeded: value matches database record!");

  // 4. Touch customer updatedAt
  console.log(`[DB Service] Touching customer record updatedAt for customerId: "${currentDoc.customerId}"`);
  await prisma.customer.update({
    where: { id: currentDoc.customerId },
    data: { updatedAt: new Date() }
  });

  // 5. Return updated customer documents list and progress
  console.log(`[DB Service] Querying updated document checklist structure for customerId: "${currentDoc.customerId}"`);
  const updatedChecklist = await getCustomerDocuments(currentDoc.customerId);
  console.log("[DB Service] Service completed. Returning updated checklist:", JSON.stringify(updatedChecklist));
  return updatedChecklist;
}
