import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { AdjustStockBatchDto } from './dto/stock-adjustment.dto';
import { InventoryService } from './inventory.service';

@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get('products')
  findAll(@Query('category') category?: string) {
    return this.inventoryService.findAll(category);
  }

  @Get('products/:id')
  findOne(@Param('id') id: string) {
    return this.inventoryService.findBySkuOrId(id);
  }

  @Post('reserve')
  reserve(@Body() dto: AdjustStockBatchDto) {
    return this.inventoryService.reserveStock(dto);
  }

  @Post('release')
  release(@Body() dto: AdjustStockBatchDto) {
    return this.inventoryService.releaseStock(dto);
  }
}
