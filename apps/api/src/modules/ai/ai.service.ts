import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { PrismaService } from '../../database/prisma.service';
import { ItemStatus } from '@prisma/client';

@Injectable()
export class AiService {
  private openai: OpenAI;

  constructor(private prisma: PrismaService, private config: ConfigService) {
    this.openai = new OpenAI({ apiKey: this.config.get<string>('OPENAI_API_KEY') });
  }

  async getInventoryInsights() {
    const [items, lowStock, categories] = await Promise.all([
      this.prisma.inventoryItem.findMany({ include: { category: true } }),
      this.prisma.inventoryItem.findMany({ where: { OR: [{ status: ItemStatus.LOW_STOCK }, { status: ItemStatus.ORDERED }] }, include: { supplier: true } }),
      this.prisma.category.findMany({ include: { _count: { select: { items: true } } } }),
    ]);

    const summary = {
      totalItems: items.length,
      lowStockCount: lowStock.length,
      totalValue: items.reduce((sum, i) => sum + (i.price || 0) * i.quantity, 0),
      categoryBreakdown: categories.map(c => ({ name: c.name, count: c._count.items })),
      lowStockItems: lowStock.map(i => ({ name: i.name, sku: i.sku, quantity: i.quantity, minQuantity: i.minQuantity, supplier: i.supplier?.name })),
    };

    try {
      const completion = await this.openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{
          role: 'user',
          content: `You are an inventory management expert. Analyze this inventory data and provide actionable insights:\n${JSON.stringify(summary, null, 2)}\n\nProvide: 1) Key observations, 2) Restock recommendations, 3) Optimization suggestions. Be concise and practical.`,
        }],
        max_tokens: 600,
      });
      return { insights: completion.choices[0].message.content, summary };
    } catch {
      return { insights: 'AI insights unavailable. Please check your OpenAI API key.', summary };
    }
  }

  async getRestockSuggestions() {
    const items = await this.prisma.inventoryItem.findMany({
      where: { OR: [{ status: ItemStatus.LOW_STOCK }, { status: ItemStatus.ORDERED }] },
      include: { supplier: true, category: true },
    });

    if (items.length === 0) return { suggestions: 'All items are well-stocked. No restock needed.', items: [] };

    try {
      const completion = await this.openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{
          role: 'user',
          content: `Generate restock order suggestions for these low-stock items:\n${JSON.stringify(items.map(i => ({ name: i.name, sku: i.sku, current: i.quantity, minimum: i.minQuantity, maximum: i.maxQuantity, supplier: i.supplier?.name, cost: i.cost })), null, 2)}\n\nFor each item, suggest order quantity and priority (high/medium/low). Be concise.`,
        }],
        max_tokens: 400,
      });
      return { suggestions: completion.choices[0].message.content, items };
    } catch {
      return { suggestions: 'Restock suggestions unavailable.', items };
    }
  }

  async categorizeItem(name: string, description?: string) {
    const categories = await this.prisma.category.findMany();
    try {
      const completion = await this.openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{
          role: 'user',
          content: `Given these categories: ${categories.map(c => c.name).join(', ')}\n\nWhich category best fits this item?\nName: ${name}\nDescription: ${description || 'N/A'}\n\nReply with just the category name or "None" if none fit.`,
        }],
        max_tokens: 50,
      });
      const suggested = completion.choices[0].message.content?.trim();
      const match = categories.find(c => c.name.toLowerCase() === suggested?.toLowerCase());
      return { suggestedCategory: suggested, categoryId: match?.id || null };
    } catch {
      return { suggestedCategory: null, categoryId: null };
    }
  }
}
