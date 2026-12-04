import { BadGatewayException, Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request, Response } from 'express';

interface RouteTarget {
  prefix: string;
  baseUrl: string;
}

@Injectable()
export class ProxyService {
  private readonly logger = new Logger(ProxyService.name);

  constructor(private readonly jwtService: JwtService) {}

  private getTargets(): RouteTarget[] {
    return [
      {
        prefix: '/api/auth',
        baseUrl: process.env.AUTH_SERVICE_URL || 'http://127.0.0.1:3001',
      },
      {
        prefix: '/api/orders',
        baseUrl: process.env.ORDERS_SERVICE_URL || 'http://127.0.0.1:3002',
      },
      {
        prefix: '/api/notifications',
        baseUrl: process.env.NOTIFICATIONS_SERVICE_URL || 'http://127.0.0.1:3003',
      },
      {
        prefix: '/api/inventory',
        baseUrl: process.env.INVENTORY_SERVICE_URL || 'http://127.0.0.1:3004',
      },
    ];
  }

  async checkAllServicesHealth() {
    const targets = [
      { name: 'auth-service', url: process.env.AUTH_SERVICE_URL || 'http://127.0.0.1:3001' },
      { name: 'orders-service', url: process.env.ORDERS_SERVICE_URL || 'http://127.0.0.1:3002' },
      {
        name: 'notifications-service',
        url: process.env.NOTIFICATIONS_SERVICE_URL || 'http://127.0.0.1:3003',
      },
      { name: 'inventory-service', url: process.env.INVENTORY_SERVICE_URL || 'http://127.0.0.1:3004' },
    ];

    const results = await Promise.all(
      targets.map(async (target) => {
        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 3000);
          const res = await fetch(`${target.url}/health`, { signal: controller.signal });
          clearTimeout(timer);
          const body = await res.json().catch(() => null);
          return {
            service: target.name,
            url: target.url,
            reachable: res.ok,
            statusCode: res.status,
            details: body,
          };
        } catch (err) {
          return {
            service: target.name,
            url: target.url,
            reachable: false,
            error: err instanceof Error ? err.message : 'Unknown error',
          };
        }
      }),
    );

    return {
      gateway: 'ok',
      timestamp: new Date().toISOString(),
      services: results,
    };
  }

  async forward(req: Request, res: Response) {
    const originalUrl = req.originalUrl || req.url;
    const match = this.getTargets().find(
      (t) => originalUrl === t.prefix || originalUrl.startsWith(`${t.prefix}/`) || originalUrl.startsWith(`${t.prefix}?`),
    );

    if (!match) {
      return res.status(404).json({
        statusCode: 404,
        message: `No upstream route registered for ${originalUrl}`,
      });
    }

    // Strip '/api' prefix so '/api/orders/123' -> '/orders/123'
    const upstreamPath = originalUrl.replace(/^\/api/, '');
    const targetUrl = `${match.baseUrl}${upstreamPath}`;

    const headers: Record<string, string> = {
      'content-type': (req.headers['content-type'] as string) || 'application/json',
    };

    if (req.headers.authorization) {
      headers['authorization'] = req.headers.authorization;
      try {
        const token = req.headers.authorization.replace(/^Bearer\s+/i, '').trim();
        const payload = await this.jwtService.verifyAsync(token, {
          secret: process.env.JWT_SECRET || 'novacart_dev_jwt_secret_2026',
        });
        if (payload?.sub) headers['x-user-id'] = String(payload.sub);
        if (payload?.email) headers['x-user-email'] = String(payload.email);
        if (payload?.role) headers['x-user-role'] = String(payload.role);
      } catch {
        // Downstream service guard will return 401 if route requires auth
      }
    }

    const hasBody = !['GET', 'HEAD'].includes(req.method.toUpperCase());
    const body =
      hasBody && req.body !== undefined && Object.keys(req.body || {}).length > 0
        ? JSON.stringify(req.body)
        : undefined;

    try {
      const upstreamRes = await fetch(targetUrl, {
        method: req.method,
        headers,
        body,
      });

      const contentType = upstreamRes.headers.get('content-type') || 'application/json';
      const rawText = await upstreamRes.text();
      res.status(upstreamRes.status).setHeader('Content-Type', contentType);
      return res.send(rawText);
    } catch (error) {
      this.logger.error(`Gateway proxy failure -> ${targetUrl}`, error as Error);
      throw new BadGatewayException(`Upstream service unavailable: ${match.prefix}`);
    }
  }
}
