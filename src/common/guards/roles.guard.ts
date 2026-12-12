import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator.js';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    // Endpoint tanpa @Roles() terbuka untuk semua
    if (!requiredRoles) {
      return true;
    }

    // Simulasi: role dibaca dari header 'x-user-role'
    const request = context.switchToHttp().getRequest();
    const userRole = request.headers['x-user-role'];

    if (!userRole || !requiredRoles.includes(userRole)) {
      throw new ForbiddenException('Akses ditolak: role tidak sesuai');
    }
    return true;
  }
}