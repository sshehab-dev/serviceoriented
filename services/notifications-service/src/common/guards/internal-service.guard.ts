import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';

@Injectable()
export class InternalServiceGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const expectedKey = process.env.INTERNAL_SERVICE_KEY || 'novacart_internal_key_2026';
    const providedKey = request.headers['x-internal-service-key'];

    if (!providedKey || providedKey !== expectedKey) {
      throw new ForbiddenException('Invalid internal service credentials');
    }
    return true;
  }
}
