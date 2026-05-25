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

    // Step 1: Alter the enum to support both old and new values
    console.log('\nStep 1: Altering enum to support both old and new values...');
    await client.query(`ALTER TYPE inventory_items_type_enum ADD VALUE IF NOT EXISTS 'PRODUCT'`);
    await client.query(`ALTER TYPE inventory_items_type_enum ADD VALUE IF NOT EXISTS 'MATERIAL'`);
    await client.query(`ALTER TYPE inventory_items_type_enum ADD VALUE IF NOT EXISTS 'BOTH'`);
    console.log('Enum altered successfully');

    // Step 2: Update data from capitalized to uppercase
    console.log('\nStep 2: Updating data from capitalized to uppercase...');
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

    // Step 3: Verify the changes
    console.log('\nStep 3: Verifying changes...');
    const checkResult = await client.query(`
      SELECT type, COUNT(*) as count
      FROM inventory_items
      GROUP BY type
      ORDER BY type;
    `);

    console.log('\nCurrent enum value distribution:');
    checkResult.rows.forEach((row) => {
      console.log(`  ${row.type}: ${row.count}`);
    });

    // Step 4: Check if there are any old values left
    const oldValuesCheck = await client.query(`
      SELECT COUNT(*) as count
      FROM inventory_items
      WHERE type IN ('Product', 'Material', 'Both')
    `);

    if (parseInt(oldValuesCheck.rows[0].count) > 0) {
      console.log(`\nWARNING: ${oldValuesCheck.rows[0].count} records still have old enum values`);
    } else {
      console.log('\nAll records have been successfully migrated to uppercase values');
    }

    console.log('\nMigration completed successfully');
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  } finally {
    await client.end();
  }
}

migrateEnumValues().catch(console.error);
