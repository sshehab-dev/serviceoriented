import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CreateProductDto, UpdateProductDto } from './dto/product.dto';
import { AdjustStockBatchDto } from './dto/stock-adjustment.dto';
import { AdminJwtGuard } from './guards/admin-jwt.guard';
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

  @UseGuards(AdminJwtGuard)
  @Post('products')
  createProduct(@Body() dto: CreateProductDto) {
    return this.inventoryService.createProduct(dto);
  }

  @UseGuards(AdminJwtGuard)
  @Patch('products/:id')
  updateProduct(@Param('id') id: string, @Body() dto: UpdateProductDto) {
    return this.inventoryService.updateProduct(id, dto);
  }

  @UseGuards(AdminJwtGuard)
  @Delete('products/:id')
  deleteProduct(@Param('id') id: string) {
    return this.inventoryService.deleteProduct(id);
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
