import 'dotenv/config';
import prisma from './src/db/prisma';

async function main() {
  const reports = await prisma.projectCompletionReport.findMany({
    select: {
      id: true,
      customerName: true,
      clientSignature: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'desc' },
    take: 5,
  });

  console.log('Recent 5 completion reports:');
  for (const r of reports) {
    console.log({
      id: r.id,
      customerName: r.customerName,
      createdAt: r.createdAt,
      hasSignature: !!r.clientSignature,
      signatureLength: r.clientSignature?.length || 0,
    });
  }
  process.exit(0);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
