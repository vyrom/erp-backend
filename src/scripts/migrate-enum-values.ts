import { Client } from 'pg';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

async function migrateEnumValues() {
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    user: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_DATABASE || 'erp_dev',
  });

  try {
    await client.connect();
    console.log('Connected to database');

    // Update enum values from capitalized to uppercase
    const result = await client.query(`
      UPDATE inventory_items
      SET type = CASE
        WHEN type = 'Product' THEN 'PRODUCT'
        WHEN type = 'Material' THEN 'MATERIAL'
        WHEN type = 'Both' THEN 'BOTH'
        ELSE type
      END
      WHERE type IN ('Product', 'Material', 'Both')
    `);

    console.log(`Updated ${result.rowCount} records`);

    // Verify the changes
    const checkResult = await client.query(`
      SELECT type, COUNT(*) as count
      FROM inventory_items
      GROUP BY type
    `);

    console.log('\nCurrent enum value distribution:');
    checkResult.rows.forEach((row) => {
      console.log(`  ${row.type}: ${row.count}`);
    });

    console.log('\nMigration completed successfully');
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  } finally {
    await client.end();
  }
}

migrateEnumValues().catch(console.error);
