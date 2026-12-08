import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Roles } from '../common/guards/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { TransformLoggingInterceptor } from '../common/interceptors/transform-logging.interceptor';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderQueryDto } from './dto/order-query.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { OrdersService } from './orders.service';

interface RequestWithUser {
  user: {
    sub: string;
    email: string;
    role: string;
  };
}

@Controller('orders')
@UseInterceptors(TransformLoggingInterceptor)
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  create(@Req() req: RequestWithUser, @Body() dto: CreateOrderDto) {
    return this.ordersService.createOrder(req.user, dto);
  }

  @Get()
  findAll(@Req() req: RequestWithUser, @Query() query: OrderQueryDto) {
    return this.ordersService.findOrders(req.user, query);
  }

  @Get('stats')
  @UseGuards(RolesGuard)
  @Roles('admin', 'staff', 'delivery', 'customer_service')
  getStats() {
    return this.ordersService.getStats();
  }

  @Get(':id')
  findOne(@Req() req: RequestWithUser, @Param('id', ParseObjectIdPipe) id: string) {
    return this.ordersService.findOrderById(req.user, id);
  }

  @Patch(':id/status')
  @UseGuards(RolesGuard)
  @Roles('admin', 'staff', 'delivery', 'customer_service')
  updateStatus(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateOrderStatusDto,
  ) {
    return this.ordersService.updateStatus(id, dto);
  }

  @Post(':id/advance-demo')
  advanceDemo(@Req() req: RequestWithUser, @Param('id', ParseObjectIdPipe) id: string) {
    return this.ordersService.advanceDemoStatus(req.user, id);
  }

  @Delete(':id')
  cancel(@Req() req: RequestWithUser, @Param('id', ParseObjectIdPipe) id: string) {
    return this.ordersService.cancelOrder(req.user, id);
  }
}
