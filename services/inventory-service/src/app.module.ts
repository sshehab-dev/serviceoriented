import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { resolveMongoUri } from './db/mongo-uri';
import { HealthController } from './health.controller';
import { InventoryModule } from './inventory/inventory.module';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      useFactory: async () => ({
        uri: await resolveMongoUri('mongodb://127.0.0.1:27017/novacart_inventory'),
      }),
    }),
    InventoryModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
