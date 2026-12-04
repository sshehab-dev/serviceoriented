import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: true,
    credentials: true,
  },
})
export class NotificationsGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  private readonly logger = new Logger(NotificationsGateway.name);

  @WebSocketServer()
  server!: Server;

  constructor(private readonly jwtService: JwtService) {}

  async handleConnection(client: Socket) {
    const token =
      (client.handshake.auth?.token as string | undefined) ||
      (client.handshake.query?.token as string | undefined);

    if (token) {
      try {
        const payload = await this.jwtService.verifyAsync(token, {
          secret: process.env.JWT_SECRET || 'novacart_dev_jwt_secret_2026',
        });
        if (payload?.sub) {
          const userRoom = `user:${payload.sub}`;
          await client.join(userRoom);
          client.data.userId = payload.sub;
          this.logger.log(`Client ${client.id} joined ${userRoom}`);
        }
      } catch {
        this.logger.warn(`Client ${client.id} connected with invalid JWT`);
      }
    }

    client.emit('ws:connected', {
      socketId: client.id,
      userId: client.data.userId || null,
      timestamp: new Date().toISOString(),
    });
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('subscribeOrder')
  async handleSubscribeOrder(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { orderId: string },
  ) {
    if (payload?.orderId) {
      const room = `order:${payload.orderId}`;
      await client.join(room);
      this.logger.log(`Client ${client.id} subscribed to ${room}`);
      return { subscribed: true, room };
    }
    return { subscribed: false };
  }

  @SubscribeMessage('unsubscribeOrder')
  async handleUnsubscribeOrder(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { orderId: string },
  ) {
    if (payload?.orderId) {
      const room = `order:${payload.orderId}`;
      await client.leave(room);
      return { unsubscribed: true, room };
    }
    return { unsubscribed: false };
  }

  emitOrderEvent(notification: {
    _id?: unknown;
    userId: string;
    orderId: string;
    orderNumber: string;
    eventType: string;
    status: string;
    title: string;
    message: string;
    createdAt?: Date;
  }) {
    const eventPayload = {
      id: notification._id ? String(notification._id) : undefined,
      userId: notification.userId,
      orderId: notification.orderId,
      orderNumber: notification.orderNumber,
      eventType: notification.eventType,
      status: notification.status,
      title: notification.title,
      message: notification.message,
      timestamp: notification.createdAt || new Date().toISOString(),
    };

    this.server.to(`user:${notification.userId}`).emit('notification:new', eventPayload);
    this.server.to(`order:${notification.orderId}`).emit('order:update', eventPayload);
    this.logger.log(
      `Broadcasted ${notification.eventType} (${notification.status}) to user:${notification.userId} & order:${notification.orderId}`,
    );
  }
}
