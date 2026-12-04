import { BadRequestException, Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';

export interface ReservedItem {
  sku: string;
  name: string;
  unitPrice: number;
  quantity: number;
}

@Injectable()
export class InventoryClientService {
  private readonly logger = new Logger(InventoryClientService.name);

  private get baseUrl(): string {
    return process.env.INVENTORY_SERVICE_URL || 'http://127.0.0.1:3004';
  }

  async reserveStock(items: Array<{ sku: string; quantity: number }>): Promise<ReservedItem[]> {
    const url = `${this.baseUrl}/inventory/reserve`;
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ items }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        reserved?: ReservedItem[];
        message?: string;
      };

      if (!response.ok) {
        throw new BadRequestException(
          payload?.message || `Teammate inventory-service rejected stock reservation`,
        );
      }

      return payload.reserved || [];
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      this.logger.error(`Failed calling teammate inventory-service at ${url}`, error as Error);
      throw new ServiceUnavailableException('Teammate inventory-service is unreachable');
    }
  }

  async releaseStock(items: Array<{ sku: string; quantity: number }>): Promise<void> {
    const url = `${this.baseUrl}/inventory/release`;
    try {
      await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ items }),
      });
    } catch (error) {
      this.logger.warn(`Failed releasing stock at ${url}: ${(error as Error).message}`);
    }
  }
}
