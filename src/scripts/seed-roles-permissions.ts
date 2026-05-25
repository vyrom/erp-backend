import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { config } from 'dotenv';

config();

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  synchronize: true,
});

async function seedRolesAndPermissions() {
  await AppDataSource.initialize();
  console.log('Database connected');

  // Define permissions
  const permissions = [
    // Inventory permissions
    { name: 'inventory:read', resource: 'inventory', action: 'read', description: 'View inventory items' },
    { name: 'inventory:create', resource: 'inventory', action: 'create', description: 'Create inventory items' },
    { name: 'inventory:update', resource: 'inventory', action: 'update', description: 'Update inventory items' },
    { name: 'inventory:delete', resource: 'inventory', action: 'delete', description: 'Delete inventory items' },
    { name: 'inventory:manage', resource: 'inventory', action: 'manage', description: 'Full inventory management' },

    // Order permissions
    { name: 'orders:read', resource: 'orders', action: 'read', description: 'View orders' },
    { name: 'orders:create', resource: 'orders', action: 'create', description: 'Create orders' },
    { name: 'orders:update', resource: 'orders', action: 'update', description: 'Update orders' },
    { name: 'orders:delete', resource: 'orders', action: 'delete', description: 'Delete orders' },
    { name: 'orders:manage', resource: 'orders', action: 'manage', description: 'Full order management' },

    // Purchase order permissions
    { name: 'purchases:read', resource: 'purchases', action: 'read', description: 'View purchase orders' },
    { name: 'purchases:create', resource: 'purchases', action: 'create', description: 'Create purchase orders' },
    { name: 'purchases:update', resource: 'purchases', action: 'update', description: 'Update purchase orders' },
    { name: 'purchases:delete', resource: 'purchases', action: 'delete', description: 'Delete purchase orders' },
    { name: 'purchases:manage', resource: 'purchases', action: 'manage', description: 'Full purchase order management' },

    // Stock permissions
    { name: 'stock:read', resource: 'stock', action: 'read', description: 'View stock transactions' },
    { name: 'stock:adjust', resource: 'stock', action: 'adjust', description: 'Adjust stock levels' },
    { name: 'stock:manage', resource: 'stock', action: 'manage', description: 'Full stock management' },

    // User management permissions
    { name: 'users:read', resource: 'users', action: 'read', description: 'View users' },
    { name: 'users:create', resource: 'users', action: 'create', description: 'Create users' },
    { name: 'users:update', resource: 'users', action: 'update', description: 'Update users' },
    { name: 'users:delete', resource: 'users', action: 'delete', description: 'Delete users' },
    { name: 'users:manage', resource: 'users', action: 'manage', description: 'Full user management' },

    // Role management permissions
    { name: 'roles:read', resource: 'roles', action: 'read', description: 'View roles' },
    { name: 'roles:create', resource: 'roles', action: 'create', description: 'Create roles' },
    { name: 'roles:update', resource: 'roles', action: 'update', description: 'Update roles' },
    { name: 'roles:delete', resource: 'roles', action: 'delete', description: 'Delete roles' },
    { name: 'roles:manage', resource: 'roles', action: 'manage', description: 'Full role management' },

    // Permission management permissions
    { name: 'permissions:read', resource: 'permissions', action: 'read', description: 'View permissions' },
    { name: 'permissions:manage', resource: 'permissions', action: 'manage', description: 'Full permission management' },

    // Customer permissions
    { name: 'customers:read', resource: 'customers', action: 'read', description: 'View customers' },
    { name: 'customers:create', resource: 'customers', action: 'create', description: 'Create customers' },
    { name: 'customers:update', resource: 'customers', action: 'update', description: 'Update customers' },
    { name: 'customers:delete', resource: 'customers', action: 'delete', description: 'Delete customers' },
    { name: 'customers:manage', resource: 'customers', action: 'manage', description: 'Full customer management' },

    // Supplier permissions
    { name: 'suppliers:read', resource: 'suppliers', action: 'read', description: 'View suppliers' },
    { name: 'suppliers:create', resource: 'suppliers', action: 'create', description: 'Create suppliers' },
    { name: 'suppliers:update', resource: 'suppliers', action: 'update', description: 'Update suppliers' },
    { name: 'suppliers:delete', resource: 'suppliers', action: 'delete', description: 'Delete suppliers' },
    { name: 'suppliers:manage', resource: 'suppliers', action: 'manage', description: 'Full supplier management' },

    // Warehouse permissions
    { name: 'warehouses:read', resource: 'warehouses', action: 'read', description: 'View warehouses' },
    { name: 'warehouses:create', resource: 'warehouses', action: 'create', description: 'Create warehouses' },
    { name: 'warehouses:update', resource: 'warehouses', action: 'update', description: 'Update warehouses' },
    { name: 'warehouses:delete', resource: 'warehouses', action: 'delete', description: 'Delete warehouses' },
    { name: 'warehouses:manage', resource: 'warehouses', action: 'manage', description: 'Full warehouse management' },

    // Category permissions
    { name: 'categories:read', resource: 'categories', action: 'read', description: 'View categories' },
    { name: 'categories:create', resource: 'categories', action: 'create', description: 'Create categories' },
    { name: 'categories:update', resource: 'categories', action: 'update', description: 'Update categories' },
    { name: 'categories:delete', resource: 'categories', action: 'delete', description: 'Delete categories' },
    { name: 'categories:manage', resource: 'categories', action: 'manage', description: 'Full category management' },

    // Unit permissions
    { name: 'units:read', resource: 'units', action: 'read', description: 'View units' },
    { name: 'units:create', resource: 'units', action: 'create', description: 'Create units' },
    { name: 'units:update', resource: 'units', action: 'update', description: 'Update units' },
    { name: 'units:delete', resource: 'units', action: 'delete', description: 'Delete units' },
    { name: 'units:manage', resource: 'units', action: 'manage', description: 'Full unit management' },
  ];

  // Insert permissions
  console.log('Seeding permissions...');
  const insertedPermissions: any[] = [];
  for (const perm of permissions) {
    const result = await AppDataSource.query(
      `INSERT INTO permissions (id, name, resource, action, description, "createdAt", "updatedAt")
       VALUES (gen_random_uuid(), $1, $2, $3, $4, NOW(), NOW())
       ON CONFLICT (name) DO UPDATE SET resource = $2, action = $3, description = $4
       RETURNING *`,
      [perm.name, perm.resource, perm.action, perm.description],
    );
    insertedPermissions.push(result[0]);
  }
  console.log(`Seeded ${insertedPermissions.length} permissions`);

  // Define roles
  const roles = [
    {
      name: 'Admin',
      description: 'Administrator with full access to all features',
      isSuperUser: true,
      permissions: [], // Admin is super user, has all permissions
    },
    {
      name: 'Stock Controller',
      description: 'Manages inventory, stock, and purchase orders',
      isSuperUser: false,
      permissions: [
        'inventory:read', 'inventory:create', 'inventory:update', 'inventory:delete',
        'stock:read', 'stock:adjust', 'stock:manage',
        'purchases:read', 'purchases:create', 'purchases:update', 'purchases:delete',
        'suppliers:read', 'suppliers:create', 'suppliers:update',
        'warehouses:read', 'warehouses:create', 'warehouses:update',
        'categories:read', 'categories:create', 'categories:update',
        'units:read', 'units:create', 'units:update',
      ],
    },
    {
      name: 'Seller',
      description: 'Handles sales orders and customer interactions',
      isSuperUser: false,
      permissions: [
        'inventory:read',
        'orders:read', 'orders:create', 'orders:update',
        'customers:read', 'customers:create', 'customers:update',
        'categories:read',
        'units:read',
      ],
    },
  ];

  // Insert roles and assign permissions
  console.log('Seeding roles...');
  for (const role of roles) {
    const result = await AppDataSource.query(
      `INSERT INTO roles (id, name, description, "isSuperUser", "createdAt", "updatedAt")
       VALUES (gen_random_uuid(), $1, $2, $3, NOW(), NOW())
       ON CONFLICT (name) DO UPDATE SET description = $2, "isSuperUser" = $3
       RETURNING *`,
      [role.name, role.description, role.isSuperUser],
    );
    const insertedRole = result[0];

    // Assign permissions to role (skip if super user)
    if (!role.isSuperUser && role.permissions.length > 0) {
      for (const permName of role.permissions) {
        const perm = insertedPermissions.find((p) => p.name === permName);
        if (perm) {
          await AppDataSource.query(
            `INSERT INTO role_permissions (role_id, permission_id)
             VALUES ($1, $2)
             ON CONFLICT DO NOTHING`,
            [insertedRole.id, perm.id],
          );
        }
      }
    }
    console.log(`Seeded role: ${role.name}`);
  }

  // Create default admin user
  console.log('Creating default admin user...');
  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  const adminUserResult = await AppDataSource.query(
    `INSERT INTO users (id, email, password, "firstName", "lastName", "isActive", "isSuperUser", "createdAt", "updatedAt")
     VALUES (gen_random_uuid(), 'admin@example.com', $1, 'Admin', 'User', true, true, NOW(), NOW())
     ON CONFLICT (email) DO UPDATE SET "firstName" = 'Admin', "lastName" = 'User', "isSuperUser" = true
     RETURNING *`,
    [hashedPassword],
  );
  const adminUser = adminUserResult[0];

  // Get Admin role
  const adminRoleResult = await AppDataSource.query(
    `SELECT * FROM roles WHERE name = 'Admin' LIMIT 1`,
  );
  const adminRole = adminRoleResult[0];

  // Assign Admin role to admin user
  if (adminRole) {
    await AppDataSource.query(
      `INSERT INTO user_roles (user_id, role_id)
       VALUES ($1, $2)
       ON CONFLICT DO NOTHING`,
      [adminUser.id, adminRole.id],
    );
  }

  console.log('Seeding completed!');
  console.log('');
  console.log('=== Default Credentials ===');
  console.log('Email: admin@example.com');
  console.log('Password: admin123');
  console.log('===========================');
  console.log('');
  console.log('=== Roles Created ===');
  console.log('1. Admin - Full access (Super User)');
  console.log('2. Stock Controller - Inventory & Purchase management');
  console.log('3. Seller - Sales & Customer management');
  console.log('=====================');

  await AppDataSource.destroy();
}

seedRolesAndPermissions().catch((error) => {
  console.error('Error seeding database:', error);
  process.exit(1);
});
