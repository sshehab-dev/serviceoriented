import { Module } from '@nestjs/common';
import { InventoryClientService } from './inventory-client.service';
import { NotificationsClientService } from './notifications-client.service';

@Module({
  providers: [InventoryClientService, NotificationsClientService],
  exports: [InventoryClientService, NotificationsClientService],
})
export class IntegrationModule {}
