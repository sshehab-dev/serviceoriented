import { Injectable, Logger } from '@nestjs/common';

export interface OrderNotificationPayload {
  userId: string;
  orderId: string;
  orderNumber: string;
  eventType: 'ORDER_CREATED' | 'ORDER_STATUS_UPDATED' | 'ORDER_CANCELLED';
  status: string;
  title: string;
  message: string;
}

@Injectable()
export class NotificationsClientService {
  private readonly logger = new Logger(NotificationsClientService.name);

  private get baseUrl(): string {
    return process.env.NOTIFICATIONS_SERVICE_URL || 'http://127.0.0.1:3003';
  }

  private get internalKey(): string {
    return process.env.INTERNAL_SERVICE_KEY || 'novacart_internal_key_2026';
  }

  async emitOrderEvent(payload: OrderNotificationPayload): Promise<void> {
    const url = `${this.baseUrl}/notifications/events`;
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-internal-service-key': this.internalKey,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const text = await response.text();
        this.logger.warn(`notifications-service returned ${response.status}: ${text}`);
      }
    } catch (error) {
      this.logger.warn(
        `Could not reach notifications-service at ${url}: ${(error as Error).message}`,
      );
    }
  }
}
