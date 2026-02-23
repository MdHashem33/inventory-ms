import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class AuditService {
  constructor(private prisma: PrismaService) {}

  findAll(query: any) {
    const { userId, itemId, action } = query;
    const where: any = {};
    if (userId) where.userId = userId;
    if (itemId) where.itemId = itemId;
    if (action) where.action = { contains: action, mode: 'insensitive' };
    return this.prisma.auditLog.findMany({
      where,
      include: { user: { select: { name: true, email: true } }, item: { select: { name: true, sku: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }
}
