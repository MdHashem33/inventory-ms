import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateItemDto, UpdateItemDto, UpdateQuantityDto, BulkStatusDto } from './dto/item.dto';
import { ItemStatus } from '@prisma/client';

const include = { category: true, supplier: true };

@Injectable()
export class ItemsService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: any) {
    const { search, status, categoryId, supplierId } = query;
    const where: any = {};
    if (search) where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { sku: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
      { tags: { has: search } },
    ];
    if (status) where.status = status;
    if (categoryId) where.categoryId = categoryId;
    if (supplierId) where.supplierId = supplierId;
    return this.prisma.inventoryItem.findMany({ where, include, orderBy: { updatedAt: 'desc' } });
  }

  async findOne(id: string) {
    const item = await this.prisma.inventoryItem.findUnique({ where: { id }, include });
    if (!item) throw new NotFoundException('Item not found');
    return item;
  }

  async create(dto: CreateItemDto, userId: string) {
    const item = await this.prisma.inventoryItem.create({ data: dto as any, include });
    await this.logAudit(userId, item.id, 'CREATE', `Created item: ${item.name}`);
    return item;
  }

  async update(id: string, dto: UpdateItemDto, userId: string) {
    const old = await this.findOne(id);
    const item = await this.prisma.inventoryItem.update({ where: { id }, data: dto as any, include });
    await this.logAudit(userId, id, 'UPDATE', `Updated item: ${item.name}`, JSON.stringify(old), JSON.stringify(item));
    return item;
  }

  async updateQuantity(id: string, dto: UpdateQuantityDto, userId: string) {
    const old = await this.findOne(id);
    const newQty = dto.quantity;
    let status = old.status;
    if (newQty <= 0) status = ItemStatus.ORDERED;
    else if (newQty <= old.minQuantity) status = ItemStatus.LOW_STOCK;
    else status = ItemStatus.IN_STOCK;
    const item = await this.prisma.inventoryItem.update({ where: { id }, data: { quantity: newQty, status }, include });
    await this.logAudit(userId, id, 'QUANTITY_UPDATE', `Quantity: ${old.quantity} → ${newQty}${dto.notes ? '. ' + dto.notes : ''}`);
    return item;
  }

  async bulkUpdateStatus(dto: BulkStatusDto, userId: string) {
    await this.prisma.inventoryItem.updateMany({ where: { id: { in: dto.ids } }, data: { status: dto.status } });
    await this.logAudit(userId, null, 'BULK_STATUS', `Bulk updated ${dto.ids.length} items to ${dto.status}`);
    return { updated: dto.ids.length };
  }

  async remove(id: string, userId: string) {
    const item = await this.findOne(id);
    await this.prisma.inventoryItem.delete({ where: { id } });
    await this.logAudit(userId, null, 'DELETE', `Deleted item: ${item.name}`);
    return { message: 'Item deleted' };
  }

  getLowStock() {
    return this.prisma.inventoryItem.findMany({
      where: { OR: [{ status: ItemStatus.LOW_STOCK }, { status: ItemStatus.ORDERED }] },
      include,
      orderBy: { quantity: 'asc' },
    });
  }

  private logAudit(userId: string, itemId: string | null, action: string, details: string, oldValue?: string, newValue?: string) {
    return this.prisma.auditLog.create({ data: { userId, itemId, action, details, oldValue, newValue } });
  }
}
