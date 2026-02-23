import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { ItemStatus } from '@prisma/client';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getStats() {
    const [totalItems, totalCategories, totalSuppliers, totalUsers,
      inStock, lowStock, ordered, discontinued,
      recentLogs, topCategories] = await Promise.all([
      this.prisma.inventoryItem.count(),
      this.prisma.category.count(),
      this.prisma.supplier.count(),
      this.prisma.user.count(),
      this.prisma.inventoryItem.count({ where: { status: ItemStatus.IN_STOCK } }),
      this.prisma.inventoryItem.count({ where: { status: ItemStatus.LOW_STOCK } }),
      this.prisma.inventoryItem.count({ where: { status: ItemStatus.ORDERED } }),
      this.prisma.inventoryItem.count({ where: { status: ItemStatus.DISCONTINUED } }),
      this.prisma.auditLog.findMany({ take: 10, orderBy: { createdAt: 'desc' }, include: { user: { select: { name: true } }, item: { select: { name: true } } } }),
      this.prisma.category.findMany({ include: { _count: { select: { items: true } } }, orderBy: { items: { _count: 'desc' } }, take: 5 }),
    ]);

    const totalValue = await this.prisma.inventoryItem.aggregate({ _sum: { price: true } });
    const lowStockItems = await this.prisma.inventoryItem.findMany({
      where: { OR: [{ status: ItemStatus.LOW_STOCK }, { status: ItemStatus.ORDERED }] },
      include: { category: true, supplier: true },
      orderBy: { quantity: 'asc' },
      take: 5,
    });

    return {
      totals: { items: totalItems, categories: totalCategories, suppliers: totalSuppliers, users: totalUsers },
      statusBreakdown: { inStock, lowStock, ordered, discontinued },
      totalInventoryValue: totalValue._sum.price || 0,
      lowStockAlerts: lowStockItems,
      recentActivity: recentLogs,
      topCategories,
    };
  }
}
