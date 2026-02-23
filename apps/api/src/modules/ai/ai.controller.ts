import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AiService } from './ai.service';

@Controller('ai')
@UseGuards(AuthGuard('jwt'))
export class AiController {
  constructor(private service: AiService) {}

  @Get('insights') getInsights() { return this.service.getInventoryInsights(); }
  @Get('restock') getRestock() { return this.service.getRestockSuggestions(); }
  @Post('categorize') categorize(@Body() body: { name: string; description?: string }) { return this.service.categorizeItem(body.name, body.description); }
}
