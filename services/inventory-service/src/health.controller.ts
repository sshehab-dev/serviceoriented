import { Controller, Get } from '@nestjs/common';

@Controller('health')
export class HealthController {
  @Get()
  check() {
    return {
      status: 'ok',
      service: 'inventory-service (teammate-integration-ref)',
      database: 'novacart_inventory',
      timestamp: new Date().toISOString(),
    };
  }
}
