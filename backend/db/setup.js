import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { pool } from './pool.js';

if (!process.env.DATABASE_URL?.trim()) {
  console.error('DATABASE_URL is required. Add your Neon connection string to backend/.env.');
  process.exitCode = 1;
} else {
  try {
    const schemaUrl = new URL('./schema.sql', import.meta.url);
    const schema = await readFile(fileURLToPath(schemaUrl), 'utf8');
    await pool.query(schema);
    console.log('TechMantra database schema is ready.');
  } catch (error) {
    console.error(
      'Database setup failed:',
      error instanceof Error ? error.name : 'Unknown database error.',
    );
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}
