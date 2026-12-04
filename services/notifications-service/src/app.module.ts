import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { resolveMongoUri } from './db/mongo-uri';
import { HealthController } from './health.controller';
import { NotificationsModule } from './notifications/notifications.module';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      useFactory: async () => ({
        uri: await resolveMongoUri('mongodb://127.0.0.1:27017/novacart_notifications'),
      }),
    }),
    NotificationsModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
