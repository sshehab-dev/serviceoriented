import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ProxyController } from './proxy/proxy.controller';
import { ProxyService } from './proxy/proxy.service';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'novacart_dev_jwt_secret_2026',
    }),
  ],
  controllers: [ProxyController],
  providers: [ProxyService],
})
export class AppModule {}
