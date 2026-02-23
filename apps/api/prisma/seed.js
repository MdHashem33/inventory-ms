"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = require("bcrypt");
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('Seeding database...');
    const adminPassword = await bcrypt.hash('Admin123!', 10);
    const managerPassword = await bcrypt.hash('Manager123!', 10);
    const staffPassword = await bcrypt.hash('Staff123!', 10);
    const admin = await prisma.user.upsert({
        where: { email: 'admin@inventory.com' },
        update: {},
        create: { email: 'admin@inventory.com', name: 'Admin User', password: adminPassword, role: client_1.Role.ADMIN },
    });
    const manager = await prisma.user.upsert({
        where: { email: 'manager@inventory.com' },
        update: {},
        create: { email: 'manager@inventory.com', name: 'Manager User', password: managerPassword, role: client_1.Role.MANAGER },
    });
    await prisma.user.upsert({
        where: { email: 'staff@inventory.com' },
        update: {},
        create: { email: 'staff@inventory.com', name: 'Staff User', password: staffPassword, role: client_1.Role.STAFF },
    });
    const electronics = await prisma.category.upsert({
        where: { name: 'Electronics' },
        update: {},
        create: { name: 'Electronics', description: 'Electronic devices and components', color: '#3b82f6' },
    });
    const office = await prisma.category.upsert({
        where: { name: 'Office Supplies' },
        update: {},
        create: { name: 'Office Supplies', description: 'General office supplies and stationery', color: '#10b981' },
    });
    const furniture = await prisma.category.upsert({
        where: { name: 'Furniture' },
        update: {},
        create: { name: 'Furniture', description: 'Office and warehouse furniture', color: '#f59e0b' },
    });
    const techSupplier = await prisma.supplier.upsert({
        where: { id: 'supplier-1' },
        update: {},
        create: { id: 'supplier-1', name: 'TechSource Inc.', email: 'orders@techsource.com', phone: '+1-555-0100', address: '123 Tech Ave, San Francisco, CA' },
    });
    const officeSupplier = await prisma.supplier.upsert({
        where: { id: 'supplier-2' },
        update: {},
        create: { id: 'supplier-2', name: 'OfficeWorld', email: 'supply@officeworld.com', phone: '+1-555-0200', address: '456 Office Blvd, Chicago, IL' },
    });
    const items = [
        { name: 'Laptop Pro 15"', sku: 'LAP-001', quantity: 25, minQuantity: 10, price: 1299.99, cost: 950.00, status: client_1.ItemStatus.IN_STOCK, categoryId: electronics.id, supplierId: techSupplier.id, location: 'Shelf A1', tags: ['laptop', 'computer'], unit: 'units' },
        { name: 'Wireless Mouse', sku: 'MOU-001', quantity: 3, minQuantity: 10, price: 29.99, cost: 15.00, status: client_1.ItemStatus.LOW_STOCK, categoryId: electronics.id, supplierId: techSupplier.id, location: 'Shelf A2', tags: ['mouse', 'peripheral'], unit: 'units' },
        { name: 'USB-C Hub', sku: 'HUB-001', quantity: 0, minQuantity: 5, price: 49.99, cost: 25.00, status: client_1.ItemStatus.ORDERED, categoryId: electronics.id, supplierId: techSupplier.id, location: 'Shelf A3', tags: ['hub', 'usb'], unit: 'units' },
        { name: 'Office Chair', sku: 'CHR-001', quantity: 12, minQuantity: 3, price: 299.99, cost: 180.00, status: client_1.ItemStatus.IN_STOCK, categoryId: furniture.id, supplierId: officeSupplier.id, location: 'Warehouse B', tags: ['chair', 'ergonomic'], unit: 'units' },
        { name: 'A4 Paper Ream', sku: 'PAP-001', quantity: 150, minQuantity: 50, price: 8.99, cost: 4.50, status: client_1.ItemStatus.IN_STOCK, categoryId: office.id, supplierId: officeSupplier.id, location: 'Shelf C1', tags: ['paper', 'stationery'], unit: 'reams' },
        { name: 'Monitor 27"', sku: 'MON-001', quantity: 8, minQuantity: 5, price: 399.99, cost: 280.00, status: client_1.ItemStatus.IN_STOCK, categoryId: electronics.id, supplierId: techSupplier.id, location: 'Shelf A4', tags: ['monitor', 'display'], unit: 'units' },
        { name: 'Mechanical Keyboard', sku: 'KEY-001', quantity: 2, minQuantity: 8, price: 89.99, cost: 55.00, status: client_1.ItemStatus.LOW_STOCK, categoryId: electronics.id, supplierId: techSupplier.id, location: 'Shelf A2', tags: ['keyboard', 'peripheral'], unit: 'units' },
        { name: 'Ballpoint Pens (Box)', sku: 'PEN-001', quantity: 0, minQuantity: 20, price: 12.99, cost: 6.00, status: client_1.ItemStatus.DISCONTINUED, categoryId: office.id, supplierId: officeSupplier.id, location: 'Shelf C2', tags: ['pens', 'stationery'], unit: 'boxes' },
    ];
    for (const item of items) {
        await prisma.inventoryItem.upsert({
            where: { sku: item.sku },
            update: {},
            create: item,
        });
    }
    await prisma.auditLog.createMany({
        data: [
            { userId: admin.id, action: 'CREATE', details: 'Initial inventory setup - 8 items created' },
            { userId: manager.id, action: 'STATUS_CHANGE', details: 'Marked Wireless Mouse as LOW_STOCK' },
        ],
    });
    console.log('Seed completed!');
    console.log('Created users: admin@inventory.com, manager@inventory.com, staff@inventory.com');
    console.log('Created 3 categories, 2 suppliers, 8 inventory items');
}
main().catch(console.error).finally(() => prisma.$disconnect());
//# sourceMappingURL=seed.js.map