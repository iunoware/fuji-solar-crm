/* eslint-disable @typescript-eslint/no-explicit-any */
import { prisma } from "@/db/prisma";

/**
 * Generates the next atomic, concurrency-safe quotation number for Fuji Solar.
 * Required Format: FS + 5-digit sequence (e.g. FS00500, FS00501, ..., FS01000).
 * Sequence starts at 500.
 *
 * Uses a PostgreSQL native SEQUENCE object (`quotation_number_seq`) with `nextval()`.
 * Guaranteed to be atomic, thread-safe, and concurrency-protected.
 */
export async function generateNextQuotationNumber(
  client: any = prisma,
): Promise<string> {
  // Ensure the PostgreSQL sequence exists starting at 500
  await client.$executeRawUnsafe(`
    DO $$
    BEGIN
      IF NOT EXISTS (SELECT 1 FROM pg_sequences WHERE sequencename = 'quotation_number_seq') THEN
        CREATE SEQUENCE quotation_number_seq START WITH 500 MINVALUE 500;

        PERFORM setval(
          'quotation_number_seq',
          GREATEST(
            500,
            COALESCE(
              (
                SELECT MAX(CAST(SUBSTRING("quotationNumber" FROM 3) AS INTEGER))
                FROM "quotations"
                WHERE "quotationNumber" ~ '^FS[0-9]+$'
              ) + 1,
              500
            )
          ),
          false
        );
      END IF;
    END $$;
  `);

  // Obtain the next atomic sequence value from PostgreSQL
  const result: Array<{ seq: bigint | number }> = await client.$queryRawUnsafe(
    `SELECT nextval('quotation_number_seq') AS seq;`,
  );

  const seqNum = Number(result[0].seq);
  const formattedSeq = String(seqNum).padStart(5, "0");
  return `FS${formattedSeq}`;
}
