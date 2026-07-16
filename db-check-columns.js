const { Client } = require('pg');
const dotenv = require('dotenv');
dotenv.config();

const client = new Client({
  connectionString: process.env.DATABASE_URL,
});

async function main() {
  await client.connect();
  const res = await client.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'quotations'");
  console.log("Columns of 'quotations' table:");
  console.log(res.rows);
  await client.end();
}

main().catch(console.error);
