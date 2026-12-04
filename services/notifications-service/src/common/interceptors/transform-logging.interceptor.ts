import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, map, tap } from 'rxjs';

@Injectable()
export class TransformLoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(TransformLoggingInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const startedAt = Date.now();
    const req = context.switchToHttp().getRequest();
    const method = req?.method || 'UNKNOWN';
    const url = req?.originalUrl || req?.url || '';

    return next.handle().pipe(
      tap(() => {
        const duration = Date.now() - startedAt;
        this.logger.log(`${method} ${url} completed in ${duration}ms`);
      }),
      map((data) => ({
        success: true,
        service: 'notifications-service',
        timestamp: new Date().toISOString(),
        durationMs: Date.now() - startedAt,
        data,
      })),
    );
  }
}
