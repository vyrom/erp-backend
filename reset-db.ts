import { Client } from 'pg';

const client = new Client({
  host: 'localhost',
  port: 5437,
  user: 'postgres',
  password: 'postgres',
  database: 'erp_dev',
});

async function reset() {
  try {
    await client.connect();
    console.log('Connected to database');

    // Drop tables in correct order
    await client.query('DROP TABLE IF EXISTS order_items CASCADE');
    await client.query('DROP TABLE IF EXISTS orders CASCADE');
    await client.query('DROP TABLE IF EXISTS inventory_items CASCADE');
    // Also drop old tables if they exist
    await client.query('DROP TABLE IF EXISTS jewelry_items CASCADE');

    console.log('Tables dropped successfully');
  } catch (err) {
    console.error('Error dropping tables', err);
  } finally {
    await client.end();
  }
}

reset();
