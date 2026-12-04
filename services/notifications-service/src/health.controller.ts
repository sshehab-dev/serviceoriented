import { Controller, Get } from '@nestjs/common';

@Controller('health')
export class HealthController {
  @Get()
  check() {
    return {
      status: 'ok',
      service: 'notifications-service',
      database: 'novacart_notifications',
      realtime: 'websockets (socket.io)',
      timestamp: new Date().toISOString(),
    };
  }
}
