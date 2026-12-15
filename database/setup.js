require('dotenv').config();
const { Client } = require('pg');
const { readFileSync } = require('node:fs');
const path = require('node:path');

async function setup() {
  const db = new Client();
  await db.connect();
  try {
    await db.query('BEGIN');
    await db.query(readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));
    const products = await db.query('SELECT id FROM products LIMIT 1');
    if (products.rowCount === 0) {
      await db.query(readFileSync(path.join(__dirname, 'seed.sql'), 'utf8'));
    }
    await db.query('COMMIT');
    console.log('Database ready.');
  } catch (error) {
    await db.query('ROLLBACK');
    throw error;
  } finally {
    await db.end();
  }
}

setup().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
