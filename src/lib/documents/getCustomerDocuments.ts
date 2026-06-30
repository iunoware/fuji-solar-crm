import { prisma } from "@/db/prisma";

export async function getCustomerDocuments(customerId: string) {
  const customer = await prisma.customer.findUnique({
    where: { id: customerId },
    include: {
      city: true,
      projects: {
        select: {
          id: true,
          projectCode: true
        }
      },
      customerDocuments: {
        include: {
          document: true
        },
        orderBy: {
          createdAt: "asc"
        }
      }
    }
  });

  if (!customer) {
    throw new Error("Customer not found");
  }

  const mainProject = customer.projects?.[0] || null;

  const assignedDocuments = customer.customerDocuments.map(cd => {
    const isCompleted = cd.documentValue !== undefined && cd.documentValue.trim() !== "";
    const isOthers = cd.document.name === "Others";
    
    // For "Others" category, remarks is used to store the customDocumentName.
    const customDocumentName = isOthers ? cd.remarks : null;

    // Display the custom document name if it's Others, otherwise show predefined name
    const documentName = isOthers && cd.remarks ? cd.remarks : cd.document.name;

    return {
      id: cd.id,
      documentId: cd.documentId,
      documentName: documentName,
      customDocumentName,
      documentValue: cd.documentValue,
      isCompleted,
      isRequired: cd.document.isRequired,
      remarks: cd.remarks
    };
  });

  return {
    customer: {
      id: customer.id,
      name: customer.name,
      phone: customer.phone,
      city: customer.city ? { id: customer.city.id, name: customer.city.name } : { id: "", name: customer.cityId }
    },
    project: mainProject ? { id: mainProject.id, projectCode: mainProject.projectCode } : null,
    assignedDocuments
  };
}
