import { prisma } from "@/db/prisma";
import { PipelineStage } from "@prisma/client";

export interface CreateLeadActivityInput {
  leadId: string;
  userId: string;
  action: string;
  fromStage?: PipelineStage | null;
  toStage?: PipelineStage | null;
  notes?: string | null;
}

/**
 * Creates a LeadActivity record. If a transaction context (tx) is provided,
 * it runs within that transaction, ensuring atomicity.
 */
export async function logLeadActivity(
  tx: any,
  input: CreateLeadActivityInput
) {
  const client = tx || prisma;
  return client.leadActivity.create({
    data: {
      leadId: input.leadId,
      userId: input.userId,
      action: input.action,
      fromStage: input.fromStage || null,
      toStage: input.toStage || null,
      notes: input.notes || null,
    },
  });
}
