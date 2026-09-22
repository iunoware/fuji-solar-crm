-- Create sequence for automatic quotation numbering starting at 500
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
