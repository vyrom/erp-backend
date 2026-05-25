
import { DataSource } from "typeorm";
import { InventoryItem, MetalType, MetalPurity } from "../src/domain/model/inventory-item.model";
import { ProductStock } from "../src/domain/model/product-stock.model";
import { config } from "dotenv";

config();

const dataSource = new DataSource({
  type: "postgres",
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "5432"),
  username: process.env.DB_USERNAME || "postgres",
  password: process.env.DB_PASSWORD || "postgres",
  database: process.env.DB_NAME || "erp_dev",
  entities: [InventoryItem],
  synchronize: false,
});

async function seed() {
  try {
    await dataSource.initialize();
    console.log("Database connected");

    const repo = dataSource.getRepository(InventoryItem);
    const count = await repo.count();
    console.log(`Current item count: ${count}`);

    if (count > 40) {
      console.log("Enough items already exist. Skipping seed.");
      await dataSource.destroy();
      return;
    }

    const itemsToCreate = 50;
    console.log(`Creating ${itemsToCreate} dummy items...`);

    const metalTypes = Object.values(MetalType);
    const metalPurities = Object.values(MetalPurity);

    for (let i = 0; i < itemsToCreate; i++) {
      const metal = metalTypes[Math.floor(Math.random() * metalTypes.length)];
      const purity = metalPurities[Math.floor(Math.random() * metalPurities.length)];
      const name = `${metal} Ring ${i + 1}`;
      
      const item = new InventoryItem({
        sku: `SKU-${Date.now()}-${i}`,
        name: name,
        description: `Beautiful ${name} with high quality finish.`,
        retailPrice: Math.floor(Math.random() * 1000) + 100,
        laborCost: Math.floor(Math.random() * 100) + 50,
        stockQuantity: Math.floor(Math.random() * 50),
        imageUrl: "https://placehold.co/400",
        attributes: {
          metalType: metal,
          metalPurity: purity,
          metalWeightGrams: Math.floor(Math.random() * 10) + 1
        }
      });

      await repo.save(item);
    }

    console.log("Seeding complete!");
  } catch (error) {
    console.error("Error seeding database:", error);
  } finally {
    if (dataSource.isInitialized) {
      await dataSource.destroy();
    }
  }
}

seed();
