import { DataSource } from 'typeorm';
import {
  InventoryItem,
  InventoryAttributes,
  ItemType,
} from '../domain/model/inventory-item.model';
import { Warehouse } from '../domain/model/warehouse.model';
import { Branch } from '../domain/model/branch.model';
import { ProductStock } from '../domain/model/product-stock.model';
import { Category } from '../domain/model/category.model';
import { Unit } from '../domain/model/unit.model';
import { ProductMaterial } from '../domain/model/product-material.model';
import { Customer } from '../domain/model/customer.model';
import { Order, OrderItem } from '../domain/model/order.model';
import { StockTransaction } from '../domain/model/stock-transaction.model';
import { Supplier } from '../domain/model/supplier.model';
import { PurchaseOrder } from '../domain/model/purchase-order.model';
import { PurchaseOrderItem } from '../domain/model/purchase-order-item.model';
import { Modifier } from '../domain/model/modifier.model';

const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5437'),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_DATABASE || 'erp_dev',
  entities: [
    InventoryItem,
    Warehouse,
    Branch,
    ProductStock,
    Category,
    Unit,
    ProductMaterial,
    Customer,
    Order,
    OrderItem,
    StockTransaction,
    Supplier,
    PurchaseOrder,
    PurchaseOrderItem,
    Modifier,
  ],
  synchronize: false,
});

// Clothing categories
const clothingCategories = [
  { name: 'T-Shirts', code: 'TSH' },
  { name: 'Shirts', code: 'SHT' },
  { name: 'Pants', code: 'PNT' },
  { name: 'Jeans', code: 'JNS' },
  { name: 'Dresses', code: 'DRS' },
  { name: 'Skirts', code: 'SKT' },
  { name: 'Jackets', code: 'JKT' },
  { name: 'Hoodies', code: 'HDY' },
  { name: 'Sweaters', code: 'SWT' },
  { name: 'Shorts', code: 'SRT' },
];

// Clothing sizes
const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

// Colors with hex codes
const colors = [
  { name: 'Black', hex: '#000000' },
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Navy Blue', hex: '#1B2A4E' },
  { name: 'Gray', hex: '#808080' },
  { name: 'Red', hex: '#FF0000' },
  { name: 'Green', hex: '#008000' },
  { name: 'Beige', hex: '#F5F5DC' },
  { name: 'Brown', hex: '#964B00' },
  { name: 'Pink', hex: '#FFC0CB' },
  { name: 'Yellow', hex: '#FFFF00' },
  { name: 'Orange', hex: '#FFA500' },
  { name: 'Purple', hex: '#800080' },
];

// Product name templates by category
const productTemplates: Record<string, string[]> = {
  'T-Shirts': [
    'Classic Cotton Tee',
    'Graphic Print T-Shirt',
    'Striped Casual Tee',
    'V-Neck Basic Tee',
    'Pocket T-Shirt',
    'Oversized Boyfriend Tee',
    'Fitted Crew Neck',
    'Vintage Wash Tee',
    'Embroidered Logo Tee',
    'Henley T-Shirt',
    'Long Sleeve Basic Tee',
    'Thermal Henley',
    'Pocket Long Sleeve',
    'Graphic Long Sleeve',
    'Striped Long Sleeve',
    'Solid Color Long Sleeve',
    'Vintage Long Sleeve',
    'Athletic Performance Tee',
    'Moisture-Wicking Tee',
    'Premium Cotton Tee',
  ],
  'Shirts': [
    'Oxford Button-Down',
    'Slim Fit Dress Shirt',
    'Casual Linen Shirt',
    'Chambray Work Shirt',
    'Flannel Plaid Shirt',
    'Denim Western Shirt',
    'Polo Shirt Classic',
    'Mandarin Collar Shirt',
    'Printed Resort Shirt',
    'Grandad Collar Shirt',
    'Checked Casual Shirt',
    'Solid Oxford Shirt',
    'Striped Dress Shirt',
    'Short Sleeve Button-Up',
    'Linen Blend Shirt',
    'Cotton Poplin Shirt',
    'Relaxed Fit Shirt',
    'Tailored Fit Shirt',
    'Easy Care Shirt',
    'Premium Dress Shirt',
  ],
  'Pants': [
    'Classic Chino Pants',
    'Slim Fit Trousers',
    'Wide Leg Pants',
    'Cargo Pants',
    'Drawstring Pants',
    'Pleated Trousers',
    'Straight Leg Chinos',
    'Tapered Pants',
    'Corduroy Pants',
    'Linen Trousers',
    'Wool Dress Pants',
    'Cotton Twill Pants',
    'Relaxed Fit Pants',
    'Athletic Fit Pants',
    'Stretch Chino Pants',
    'Formal Dress Trousers',
    'Casual Cotton Pants',
    'Elastic Waist Pants',
    'Flat Front Trousers',
    'Premium Wool Pants',
  ],
  'Jeans': [
    'Slim Fit Jeans',
    'Straight Leg Jeans',
    'Skinny Jeans',
    'Relaxed Fit Jeans',
    'Bootcut Jeans',
    'Mom Jeans',
    'Boyfriend Jeans',
    'High Rise Jeans',
    'Mid Rise Jeans',
    'Low Rise Jeans',
    'Distressed Jeans',
    'Ripped Skinny Jeans',
    'Dark Wash Jeans',
    'Light Wash Jeans',
    'Black Jeans',
    'White Jeans',
    'Grey Jeans',
    'Vintage Wash Jeans',
    'Raw Denim Jeans',
    'Stretch Jeans',
  ],
  'Dresses': [
    'Floral Midi Dress',
    'Little Black Dress',
    'Maxi Dress',
    'Wrap Dress',
    'Shirt Dress',
    'A-Line Dress',
    'Bodycon Dress',
    'Fit and Flare Dress',
    'Shift Dress',
    'Sundress',
    'Cocktail Dress',
    'Off-Shoulder Dress',
    'Slip Dress',
    'Smocked Dress',
    'Tiered Dress',
    'Shirtdress',
    'Peasant Dress',
    'T-Shirt Dress',
    'Denim Dress',
    'Linen Dress',
  ],
  'Skirts': [
    'A-Line Skirt',
    'Pencil Skirt',
    'Maxi Skirt',
    'Midi Skirt',
    'Mini Skirt',
    'Pleated Skirt',
    'Wrap Skirt',
    'Denim Skirt',
    'Leather Skirt',
    'Tulle Skirt',
    'Circle Skirt',
    'Tiered Skirt',
    'Slit Skirt',
    'Gathered Skirt',
    'Button-Down Skirt',
    'Cargo Skirt',
    'Athletic Skirt',
    'Floral Print Skirt',
    'Solid Color Skirt',
    'Striped Skirt',
  ],
  'Jackets': [
    'Denim Jacket',
    'Leather Biker Jacket',
    'Bomber Jacket',
    'Blazer',
    'Windbreaker',
    'Trench Coat',
    'Puffer Jacket',
    'Utility Jacket',
    'Trucker Jacket',
    'Field Jacket',
    'Coach Jacket',
    'Anorak Jacket',
    'Track Jacket',
    'Varsity Jacket',
    'Cropped Jacket',
    'Longline Blazer',
    'Moto Jacket',
    'Quilted Jacket',
    'Rain Jacket',
    'Lightweight Jacket',
  ],
  'Hoodies': [
    'Classic Pullover Hoodie',
    'Zip-Up Hoodie',
    'Oversized Hoodie',
    'Cropped Hoodie',
    'Graphic Hoodie',
    'Color Block Hoodie',
    'Fleece Hoodie',
    'Thermal Hoodie',
    'Athletic Hoodie',
    'Premium Cotton Hoodie',
    'Heavyweight Hoodie',
    'Lightweight Hoodie',
    'Pocket Hoodie',
    'Embroidered Hoodie',
    'Striped Hoodie',
    'Solid Color Hoodie',
    'Tie-Dye Hoodie',
    'Vintage Wash Hoodie',
    'Tech Fleece Hoodie',
    'Wool Blend Hoodie',
  ],
  'Sweaters': [
    'Crew Neck Sweater',
    'V-Neck Sweater',
    'Cardigan Sweater',
    'Turtleneck Sweater',
    'Cable Knit Sweater',
    'Chunky Knit Sweater',
    'Cashmere Sweater',
    'Wool Blend Sweater',
    'Cotton Sweater',
    'Mohair Sweater',
    'Ribbed Sweater',
    'Intarsia Sweater',
    'Fair Isle Sweater',
    'Striped Sweater',
    'Solid Color Sweater',
    'Oversized Sweater',
    'Fitted Sweater',
    'Poncho Sweater',
    'Pullover Sweater',
    'Half-Zip Sweater',
  ],
  'Shorts': [
    'Denim Shorts',
    'Chino Shorts',
    'Athletic Shorts',
    'Cargo Shorts',
    'Linen Shorts',
    'High Waist Shorts',
    'Bermuda Shorts',
    'Running Shorts',
    'Board Shorts',
    'Cotton Shorts',
    'Drawstring Shorts',
    'Pleated Shorts',
    'Flat Front Shorts',
    'Elastic Waist Shorts',
    'Tailored Shorts',
    'Casual Shorts',
    'Printed Shorts',
    'Solid Color Shorts',
    'Striped Shorts',
    'Gym Shorts',
  ],
};

// Promotional modifiers
const promotionModifiers = [
  {
    name: 'Discount',
    options: [
      { name: '10% Off', price: -10 },
      { name: '15% Off', price: -15 },
      { name: '20% Off', price: -20 },
      { name: '25% Off', price: -25 },
      { name: '30% Off', price: -30 },
      { name: 'Buy 2 Get 10% Off', price: -10 },
      { name: 'Buy 3 Get 20% Off', price: -20 },
      { name: 'Flash Sale 40% Off', price: -40 },
      { name: 'Weekend Special 15% Off', price: -15 },
      { name: 'Clearance 50% Off', price: -50 },
    ],
    allowMultiple: false,
    required: false,
  },
  {
    name: 'Bundle Deal',
    options: [
      { name: 'Buy 2 Save $5', price: -5 },
      { name: 'Buy 2 Save $10', price: -10 },
      { name: 'Buy 3 Save $15', price: -15 },
      { name: 'Complete Outfit -$20', price: -20 },
      { name: 'Mix & Match 3 for $99', price: -25 },
    ],
    allowMultiple: false,
    required: false,
  },
  {
    name: 'Membership',
    options: [
      { name: 'VIP Member 5% Off', price: -5 },
      { name: 'Gold Member 10% Off', price: -10 },
      { name: 'Platinum Member 15% Off', price: -15 },
      { name: 'First Purchase 10% Off', price: -10 },
      { name: 'Birthday Bonus 20% Off', price: -20 },
    ],
    allowMultiple: false,
    required: false,
  },
  {
    name: 'Seasonal Sale',
    options: [
      { name: 'Summer Sale 20% Off', price: -20 },
      { name: 'Winter Sale 25% Off', price: -25 },
      { name: 'Spring Sale 15% Off', price: -15 },
      { name: 'Fall Sale 20% Off', price: -20 },
      { name: 'End of Season 35% Off', price: -35 },
      { name: 'Black Friday 40% Off', price: -40 },
      { name: 'Cyber Monday 35% Off', price: -35 },
      { name: 'Holiday Special 30% Off', price: -30 },
    ],
    allowMultiple: false,
    required: false,
  },
];

// Base price ranges by category
const priceRanges: Record<string, { min: number; max: number }> = {
  'T-Shirts': { min: 15, max: 45 },
  'Shirts': { min: 35, max: 85 },
  'Pants': { min: 40, max: 120 },
  'Jeans': { min: 50, max: 150 },
  'Dresses': { min: 45, max: 180 },
  'Skirts': { min: 30, max: 90 },
  'Jackets': { min: 60, max: 250 },
  'Hoodies': { min: 40, max: 100 },
  'Sweaters': { min: 45, max: 150 },
  'Shorts': { min: 25, max: 70 },
};

// Generate random price within range
function getRandomPrice(category: string): number {
  const range = priceRanges[category] || { min: 20, max: 100 };
  const price = Math.random() * (range.max - range.min) + range.min;
  return Math.round(price * 100) / 100; // Round to 2 decimal places
}

// Generate variants for a product
function generateVariants(
  basePrice: number,
  category: string,
): { name: string; price: number; sku: string }[] {
  const variants: { name: string; price: number; sku: string }[] = [];
  const categorySizes = sizes.slice(0, 4 + Math.floor(Math.random() * 3)); // Random 4-6 sizes
  const categoryColors = colors.slice(0, 3 + Math.floor(Math.random() * 4)); // Random 3-6 colors

  // Size-based price adjustments
  const sizePriceAdjust: Record<string, number> = {
    XS: 0,
    S: 0,
    M: 0,
    L: 2,
    XL: 4,
    XXL: 6,
  };

  categorySizes.forEach((size) => {
    categoryColors.forEach((color) => {
      const priceAdjust = sizePriceAdjust[size] || 0;
      const finalPrice = Math.round((basePrice + priceAdjust) * 100) / 100;
      variants.push({
        name: `${color.name} / ${size}`,
        price: finalPrice,
        sku: `${category.substring(0, 3).toUpperCase()}-${size}-${color.name.substring(0, 3).toUpperCase()}`,
      });
    });
  });

  return variants;
}

// Select random promotions for a product
function selectRandomPromotions(): typeof promotionModifiers {
  const numPromotions = Math.floor(Math.random() * 3) + 1; // 1-3 promotions
  const shuffled = [...promotionModifiers].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, numPromotions);
}

async function seed() {
  try {
    console.log('Connecting to database...');
    await dataSource.initialize();
    console.log('Connected!');

    const branchRepo = dataSource.getRepository(Branch);
    const warehouseRepo = dataSource.getRepository(Warehouse);
    const itemRepo = dataSource.getRepository(InventoryItem);
    const stockRepo = dataSource.getRepository(ProductStock);
    const categoryRepo = dataSource.getRepository(Category);
    const unitRepo = dataSource.getRepository(Unit);

    // 0. Create Units
    const units = [
      { name: 'pcs', description: 'Pieces' },
      { name: 'box', description: 'Box' },
      { name: 'pack', description: 'Pack' },
    ];

    for (const unitData of units) {
      let unit = await unitRepo.findOneBy({ name: unitData.name });
      if (!unit) {
        console.log(`Creating Unit: ${unitData.name}...`);
        unit = unitRepo.create(unitData);
        await unitRepo.save(unit);
      }
    }

    // 1. Create Branch
    let mainBranch = await branchRepo.findOneBy({ name: 'Fashion Store Main' });
    if (!mainBranch) {
      console.log('Creating Fashion Store Main Branch...');
      mainBranch = branchRepo.create({
        name: 'Fashion Store Main',
        location: '456 Fashion Ave, Downtown',
        contact: '555-FASH',
      });
      await branchRepo.save(mainBranch);
    }

    // 2. Create Warehouses
    const warehouses = [
      { name: 'Main Store', type: 'Physical Store', isDefault: true },
      { name: 'Outlet Store', type: 'Physical Store', isDefault: false },
      { name: 'Distribution Center', type: 'Warehouse', isDefault: false },
      { name: 'Online Fulfillment', type: 'Warehouse', isDefault: false },
    ];

    const createdWarehouses: Warehouse[] = [];

    for (const whData of warehouses) {
      let wh = await warehouseRepo.findOneBy({ name: whData.name });
      if (!wh) {
        console.log(`Creating Warehouse: ${whData.name}...`);
        wh = warehouseRepo.create({
          name: whData.name,
          branch: mainBranch,
          isDefault: whData.isDefault,
        });
        await warehouseRepo.save(wh);
      }
      createdWarehouses.push(wh);
    }

    // 3. Create Categories
    const createdCategories: Category[] = [];

    for (const catData of clothingCategories) {
      let category = await categoryRepo.findOneBy({ name: catData.name });
      if (!category) {
        console.log(`Creating Category: ${catData.name}...`);
        category = categoryRepo.create({
          name: catData.name,
          description: `${catData.name} collection`,
        });
        await categoryRepo.save(category);
      }
      createdCategories.push(category);
    }

    // 4. Generate 200 clothing products
    let productCount = 0;
    const products: InventoryItem[] = [];

    for (const category of clothingCategories) {
      const templates = productTemplates[category.name];
      if (!templates) continue;

      for (const template of templates) {
        if (productCount >= 200) break;

        const sku = `CLTH-${category.code}-${String(productCount + 1).padStart(3, '0')}`;
        const basePrice = getRandomPrice(category.name);
        const variants = generateVariants(basePrice, category.name);
        const promotions = selectRandomPromotions();

        // Random cost (40-60% of base price)
        const cost = Math.round(basePrice * (0.4 + Math.random() * 0.2) * 100) / 100;

        // Random attributes
        const attributes: InventoryAttributes = {
          category: 'Clothing',
          material: ['Cotton', 'Polyester', 'Linen', 'Wool', 'Denim', 'Silk'][
            Math.floor(Math.random() * 6)
          ],
          season: ['Spring', 'Summer', 'Fall', 'Winter', 'All Season'][
            Math.floor(Math.random() * 5)
          ],
          gender: ['Men', 'Women', 'Unisex'][Math.floor(Math.random() * 3)],
          style: ['Casual', 'Formal', 'Athletic', 'Business', 'Streetwear'][
            Math.floor(Math.random() * 5)
          ],
          isNewArrival: Math.random() > 0.7,
          isBestSeller: Math.random() > 0.8,
          isFeatured: Math.random() > 0.85,
        };

        const productData = {
          sku,
          name: template,
          description: `${template} - High quality ${attributes.material} ${category.name.toLowerCase()} perfect for ${attributes.style} wear. Available in multiple sizes and colors.`,
          type: ItemType.PRODUCT,
          category: category.name,
          unit: 'pcs',
          retailPrice: basePrice,
          cost: cost,
          laborCost: Math.round(cost * 0.1 * 100) / 100, // 10% of cost as labor
          stockQuantity: 0, // Will be set via ProductStock
          variants: variants,
          modifiers: promotions,
          attributes: attributes,
          imageUrl: `https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&auto=format&fit=crop&q=80`,
        };

        let product = await itemRepo.findOneBy({ sku: productData.sku });
        if (!product) {
          console.log(`Creating Product ${productCount + 1}/200: ${template}...`);
          product = itemRepo.create(productData);
          await itemRepo.save(product);
        } else {
          // Update existing product with new data
          Object.assign(product, productData);
          await itemRepo.save(product);
          console.log(`Updated Product ${productCount + 1}/200: ${template}`);
        }

        products.push(product);
        productCount++;

        // Assign stock to warehouses
        for (const wh of createdWarehouses) {
          let stock = await stockRepo.findOneBy({
            product: { id: product.id },
            warehouse: { id: wh.id },
          });

          if (!stock) {
            // Main store gets more stock, others get less
            const stockMultiplier = wh.isDefault ? 1 : 0.5;
            const baseStock = Math.floor(Math.random() * 100) + 20; // 20-120 units
            const finalStock = Math.floor(baseStock * stockMultiplier);

            console.log(`Setting stock for ${template} in ${wh.name}: ${finalStock}...`);
            stock = stockRepo.create({
              product: product,
              warehouse: wh,
              quantity: finalStock,
            });
            await stockRepo.save(stock);
          }
        }
      }

      if (productCount >= 200) break;
    }

    console.log(`\n========================================`);
    console.log(`Seeding completed successfully!`);
    console.log(`Total products created: ${productCount}`);
    console.log(`Categories: ${clothingCategories.length}`);
    console.log(`Warehouses: ${createdWarehouses.length}`);
    console.log(`========================================\n`);
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
}

seed();
