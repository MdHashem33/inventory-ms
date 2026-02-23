import { Controller, Get, Post, Put, Patch, Delete, Body, Param, Query, UseGuards, Req } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ItemsService } from './items.service';
import { CreateItemDto, UpdateItemDto, UpdateQuantityDto, BulkStatusDto } from './dto/item.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Role } from '@prisma/client';

@Controller('items')
@UseGuards(AuthGuard('jwt'))
export class ItemsController {
  constructor(private service: ItemsService) {}

  @Get() findAll(@Query() query: any) { return this.service.findAll(query); }
  @Get('low-stock') getLowStock() { return this.service.getLowStock(); }
  @Get(':id') findOne(@Param('id') id: string) { return this.service.findOne(id); }

  @Post()
  @UseGuards(RolesGuard) @Roles(Role.ADMIN, Role.MANAGER)
  create(@Body() dto: CreateItemDto, @Req() req: any) { return this.service.create(dto, req.user.id); }

  @Put(':id')
  @UseGuards(RolesGuard) @Roles(Role.ADMIN, Role.MANAGER)
  update(@Param('id') id: string, @Body() dto: UpdateItemDto, @Req() req: any) { return this.service.update(id, dto, req.user.id); }

  @Patch(':id/quantity')
  updateQuantity(@Param('id') id: string, @Body() dto: UpdateQuantityDto, @Req() req: any) { return this.service.updateQuantity(id, dto, req.user.id); }

  @Patch('bulk/status')
  @UseGuards(RolesGuard) @Roles(Role.ADMIN, Role.MANAGER)
  bulkStatus(@Body() dto: BulkStatusDto, @Req() req: any) { return this.service.bulkUpdateStatus(dto, req.user.id); }

  @Delete(':id')
  @UseGuards(RolesGuard) @Roles(Role.ADMIN)
  remove(@Param('id') id: string, @Req() req: any) { return this.service.remove(id, req.user.id); }
}
