import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { IntegrationModule } from '../integration/integration.module';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { Order, OrderSchema } from './schemas/order.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Order.name, schema: OrderSchema }]),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'novacart_dev_jwt_secret_2026',
    }),
    IntegrationModule,
  ],
  controllers: [OrdersController],
  providers: [OrdersService, JwtAuthGuard, RolesGuard],
})
export class OrdersModule {}
