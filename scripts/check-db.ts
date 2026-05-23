import "dotenv/config";
import { Client } from "pg";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error("DATABASE_URL is not set.");
  process.exit(1);
}

async function main() {
  const client = new Client({
    connectionString,
  });

  try {
    const startedAt = Date.now();
    await client.connect();
    await client.query("SELECT 1");
    const latencyMs = Date.now() - startedAt;

    console.log(`Database connection OK (${latencyMs}ms).`);
  } catch (error) {
    console.error("Database connection failed.");
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  } finally {
    await client.end().catch(() => undefined);
  }
}

main();
