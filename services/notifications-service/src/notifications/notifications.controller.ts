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
import { InternalServiceGuard } from '../common/guards/internal-service.guard';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { TransformLoggingInterceptor } from '../common/interceptors/transform-logging.interceptor';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import { CreateNotificationEventDto } from './dto/create-notification-event.dto';
import { QueryNotificationsDto } from './dto/query-notifications.dto';
import { NotificationsService } from './notifications.service';

interface RequestWithUser {
  user: { sub: string; email: string; role: string };
}

@Controller('notifications')
@UseInterceptors(TransformLoggingInterceptor)
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post('events')
  @UseGuards(InternalServiceGuard)
  handleInternalEvent(@Body() dto: CreateNotificationEventDto) {
    return this.notificationsService.createFromEvent(dto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  findAll(@Req() req: RequestWithUser, @Query() query: QueryNotificationsDto) {
    return this.notificationsService.findForUser(req.user.sub, query);
  }

  @Get('unread-count')
  @UseGuards(JwtAuthGuard)
  unreadCount(@Req() req: RequestWithUser) {
    return this.notificationsService.getUnreadCount(req.user.sub);
  }

  @Patch('read-all')
  @UseGuards(JwtAuthGuard)
  markAllRead(@Req() req: RequestWithUser) {
    return this.notificationsService.markAllRead(req.user.sub);
  }

  @Patch(':id/read')
  @UseGuards(JwtAuthGuard)
  markRead(@Req() req: RequestWithUser, @Param('id', ParseObjectIdPipe) id: string) {
    return this.notificationsService.markAsRead(req.user.sub, id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Req() req: RequestWithUser, @Param('id', ParseObjectIdPipe) id: string) {
    return this.notificationsService.deleteOne(req.user.sub, id);
  }
}
