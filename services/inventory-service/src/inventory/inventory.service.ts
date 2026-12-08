import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateProductDto, UpdateProductDto } from './dto/product.dto';
import { AdjustStockBatchDto } from './dto/stock-adjustment.dto';
import { Product, ProductDocument } from './schemas/product.schema';

@Injectable()
export class InventoryService implements OnModuleInit {
  private readonly logger = new Logger(InventoryService.name);

  constructor(
    @InjectModel(Product.name) private readonly productModel: Model<ProductDocument>,
  ) {}

  async onModuleInit() {
    await this.seedCatalog();
  }

  private async seedCatalog() {
    const count = await this.productModel.countDocuments();
    if (count > 0) return;

    const products = [
      {
        sku: 'NC-LAPTOP-01',
        name: 'AeroBook Pro 14"',
        category: 'Laptops',
        price: 1299,
        stock: 25,
        rating: 4.9,
        description: 'Lightweight aluminum workstation with 16GB RAM and 512GB NVMe SSD.',
      },
      {
        sku: 'NC-AUDIO-02',
        name: 'Pulse ANC Wireless Headphones',
        category: 'Audio',
        price: 249,
        stock: 60,
        rating: 4.7,
        description: 'Active noise-cancelling studio headphones with 40-hour battery life.',
      },
      {
        sku: 'NC-KEYB-03',
        name: 'TactileKey 75% Mechanical Keyboard',
        category: 'Accessories',
        price: 139,
        stock: 45,
        rating: 4.8,
        description: 'Hot-swappable wireless mechanical keyboard with gasket mount and PBT keycaps.',
      },
      {
        sku: 'NC-MON-04',
        name: 'UltraView 27" 4K USB-C Monitor',
        category: 'Monitors',
        price: 499,
        stock: 18,
        rating: 4.8,
        description: 'Color-calibrated IPS 4K display with 90W USB-C power delivery.',
      },
      {
        sku: 'NC-MOUSE-05',
        name: 'PrecisionGlide Pro Wireless Mouse',
        category: 'Accessories',
        price: 89,
        stock: 80,
        rating: 4.6,
        description: 'Ergonomic ultra-light mouse with 26,000 DPI optical sensor.',
      },
      {
        sku: 'NC-DOCK-06',
        name: 'ThunderHub 11-in-1 Dock',
        category: 'Accessories',
        price: 179,
        stock: 35,
        rating: 4.7,
        description: 'Dual 4K HDMI, 2.5G Ethernet, SD UHS-II, and 100W pass-through charging.',
      },
    ];

    await this.productModel.insertMany(products);
    this.logger.log(`Seeded ${products.length} catalog products into novacart_inventory`);
  }

  async findAll(category?: string) {
    const filter = category ? { category } : {};
    return this.productModel.find(filter).sort({ sku: 1 }).lean();
  }

  async findBySkuOrId(idOrSku: string) {
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(idOrSku);
    const product = isObjectId
      ? await this.productModel.findById(idOrSku).lean()
      : await this.productModel.findOne({ sku: idOrSku }).lean();

    if (!product) {
      throw new NotFoundException(`Product ${idOrSku} not found in inventory`);
    }
    return product;
  }

  async createProduct(dto: CreateProductDto) {
    const sku = dto.sku.trim().toUpperCase();
    const existing = await this.productModel.findOne({ sku }).lean();
    if (existing) {
      throw new ConflictException(`Product with SKU ${sku} already exists`);
    }

    const created = await this.productModel.create({
      sku,
      name: dto.name.trim(),
      category: dto.category.trim(),
      price: dto.price,
      stock: dto.stock,
      description: dto.description.trim(),
      rating: dto.rating ?? 4.8,
      imageUrl: dto.imageUrl?.trim() || undefined,
    });
    return created.toObject();
  }

  async updateProduct(idOrSku: string, dto: UpdateProductDto) {
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(idOrSku);
    const filter = isObjectId ? { _id: idOrSku } : { sku: idOrSku };
    const updated = await this.productModel
      .findOneAndUpdate(filter, { $set: dto }, { new: true })
      .lean();

    if (!updated) {
      throw new NotFoundException(`Product ${idOrSku} not found`);
    }
    return updated;
  }

  async deleteProduct(idOrSku: string) {
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(idOrSku);
    const filter = isObjectId ? { _id: idOrSku } : { sku: idOrSku };
    const deleted = await this.productModel.findOneAndDelete(filter).lean();
    if (!deleted) {
      throw new NotFoundException(`Product ${idOrSku} not found`);
    }
    return { deleted: true, sku: deleted.sku };
  }

  async reserveStock(dto: AdjustStockBatchDto) {
    const reserved: Array<{ sku: string; name: string; unitPrice: number; quantity: number }> = [];

    try {
      for (const item of dto.items) {
        const updated = await this.productModel.findOneAndUpdate(
          { sku: item.sku, stock: { $gte: item.quantity } },
          { $inc: { stock: -item.quantity } },
          { new: true },
        );

        if (!updated) {
          throw new BadRequestException(
            `Insufficient stock or unknown SKU: ${item.sku} (requested ${item.quantity})`,
          );
        }

        reserved.push({
          sku: updated.sku,
          name: updated.name,
          unitPrice: updated.price,
          quantity: item.quantity,
        });
      }
      return { reserved, status: 'RESERVED' };
    } catch (err) {
      // Compensating rollback for partial reservation
      for (const item of reserved) {
        await this.productModel.updateOne(
          { sku: item.sku },
          { $inc: { stock: item.quantity } },
        );
      }
      throw err;
    }
  }

  async releaseStock(dto: AdjustStockBatchDto) {
    for (const item of dto.items) {
      await this.productModel.updateOne(
        { sku: item.sku },
        { $inc: { stock: item.quantity } },
      );
    }
    return { released: dto.items, status: 'RELEASED' };
  }
}
