import { Client } from 'pg';

const client = new Client({
  host: 'localhost',
  port: 5437,
  user: 'postgres',
  password: 'postgres',
  database: 'erp_dev',
});

const METAL_TYPES = ['Gold', 'Platinum', 'Silver', 'Palladium'];
const PURITIES = {
  'Gold': ['24k', '22k', '18k', '14k'],
  'Platinum': ['Pt950', 'Pt900'],
  'Silver': ['925'],
  'Palladium': ['950']
};
const GEM_CUTS = ['Round', 'Princess', 'Emerald', 'Oval', 'Pear'];
const GEM_CLARITIES = ['FL', 'IF', 'VVS1', 'VS1', 'SI1'];
const GEM_COLORS = ['D', 'E', 'F', 'G', 'H', 'I'];
const NAMES = ['Ring', 'Necklace', 'Bracelet', 'Earrings', 'Pendant', 'Bangle', 'Anklet'];

function randomElement(arr: any[]) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min: number, max: number) {
  return parseFloat((Math.random() * (max - min) + min).toFixed(2));
}

async function seed() {
  try {
    await client.connect();
    console.log('Connected to database');

    const values = [];
    const query = `
      INSERT INTO inventory_items (
        sku, 
        name, 
        description, 
        attributes, 
        "laborCost", 
        "retailPrice", 
        "stockQuantity"
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
    `;

    for (let i = 1; i <= 100; i++) {
      const metalType = randomElement(METAL_TYPES);
      const metalPurity = randomElement(PURITIES[metalType as keyof typeof PURITIES]);
      const name = `${metalPurity} ${metalType} ${randomElement(NAMES)}`;
      const sku = `SKU-${1000 + i}`;
      const laborCost = randomFloat(50, 500);
      const metalWeight = randomFloat(2, 20);
      
      // Rough price estimation
      let metalPricePerGram = 0;
      if (metalType === 'Gold') metalPricePerGram = 65;
      else if (metalType === 'Platinum') metalPricePerGram = 35;
      else if (metalType === 'Silver') metalPricePerGram = 1;
      else metalPricePerGram = 40;

      const materialCost = metalWeight * metalPricePerGram;
      const retailPrice = (materialCost + laborCost) * 1.5; // 50% markup

      const attributes = {
        metalType,
        metalPurity,
        metalWeightGrams: metalWeight,
        gemType: Math.random() > 0.5 ? 'Diamond' : undefined,
        gemWeightCarat: Math.random() > 0.5 ? randomFloat(0.1, 2.0) : undefined,
        gemCut: Math.random() > 0.5 ? randomElement(GEM_CUTS) : undefined,
        gemClarity: Math.random() > 0.5 ? randomElement(GEM_CLARITIES) : undefined,
        gemColor: Math.random() > 0.5 ? randomElement(GEM_COLORS) : undefined,
      };

      await client.query(query, [
        sku,
        name,
        `Beautiful ${name} with ${metalWeight}g of ${metalType}`,
        JSON.stringify(attributes),
        laborCost,
        retailPrice.toFixed(2),
        randomInt(1, 50)
      ]);
      
      if (i % 10 === 0) console.log(`Inserted ${i} items...`);
    }

    console.log('Seeding completed successfully');
  } catch (err) {
    console.error('Error seeding database', err);
  } finally {
    await client.end();
  }
}

seed();
