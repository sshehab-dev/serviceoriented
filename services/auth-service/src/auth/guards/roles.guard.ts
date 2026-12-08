import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from './roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();
    const hasRole = user && requiredRoles.includes(user.role);
    const hasManageUsers =
      Array.isArray(user?.permissions) && user.permissions.includes('manage_users');

    if (!hasRole && !hasManageUsers) {
      throw new ForbiddenException(
        `Requires one of roles [${requiredRoles.join(', ')}], got '${user?.role || 'none'}'`,
      );
    }
    return true;
  }
}
