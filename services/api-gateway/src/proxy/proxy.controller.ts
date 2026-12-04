import { All, Controller, Get, Req, Res } from '@nestjs/common';
import { Request, Response } from 'express';
import { ProxyService } from './proxy.service';

@Controller()
export class ProxyController {
  constructor(private readonly proxyService: ProxyService) {}

  @Get('health')
  health() {
    return {
      status: 'ok',
      service: 'api-gateway',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('api/health')
  aggregatedHealth() {
    return this.proxyService.checkAllServicesHealth();
  }

  @All('api/*')
  proxyAll(@Req() req: Request, @Res() res: Response) {
    return this.proxyService.forward(req, res);
  }
}
