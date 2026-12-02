import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../common/decorators/roles.decorator';
import { PERMISSIONS_KEY } from '../common/decorators/permissions.decorator';

@Injectable()
export class RolesPermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    const requiredPerms = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles?.length && !requiredPerms?.length) return true;

    const req = context.switchToHttp().getRequest();
    const user = req.user;
    if (!user) {
      throw new ForbiddenException('Authentication required');
    }

    const userRole = String(user.role || '').toUpperCase();
    const userType = String(user.userType || '').toUpperCase();

    if (requiredRoles?.length) {
      const allowed = requiredRoles.map((r) => r.toUpperCase());
      if (!allowed.includes(userRole) && !allowed.includes(userType) && userRole !== 'SUPERADMIN') {
        throw new ForbiddenException(`Role restricted. Required: ${allowed.join(', ')}`);
      }
    }

    if (requiredPerms?.length) {
      if (userRole === 'ADMIN' || userRole === 'TENANT_ADMIN' || userRole === 'SUPERADMIN') {
        return true;
      }
      const userPerms: string[] = Array.isArray(user.permissions) ? user.permissions : [];
      const hasAll = requiredPerms.every((p) => userPerms.includes('*') || userPerms.includes(p));
      if (!hasAll) {
        throw new ForbiddenException(`Missing required permission(s): ${requiredPerms.join(', ')}`);
      }
    }

    return true;
  }
}

