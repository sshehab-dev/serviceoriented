import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './auth/auth.module';
import { resolveMongoUri } from './db/mongo-uri';
import { HealthController } from './health.controller';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      useFactory: async () => ({
        uri: await resolveMongoUri('mongodb://127.0.0.1:27017/novacart_auth'),
      }),
    }),
    AuthModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
