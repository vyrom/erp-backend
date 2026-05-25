import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSION_KEY, ROLES_KEY } from '../decorator/permissions.decorator';
import { UserRepository } from '../../domain/adapter/repository/user.repository';
import { Inject } from '@nestjs/common';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Inject('UserRepository')
    private readonly userRepository: UserRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Get required permission from decorator
    const requiredPermission = this.reflector.getAllAndOverride<{
      resource: string;
      action: string;
    }>(PERMISSION_KEY, [context.getHandler(), context.getClass()]);

    // Get required roles from decorator
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    // If no permission or roles required, allow access
    if (!requiredPermission && !requiredRoles) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    // Fetch user with roles and permissions
    const fullUser = await this.userRepository.findByIdWithRolesAndPermissions(
      user.id,
    );

    if (!fullUser) {
      throw new ForbiddenException('User not found');
    }

    // Check if user is super user
    if (fullUser.isSuperUser) {
      return true;
    }

    // Check roles if required
    if (requiredRoles && requiredRoles.length > 0) {
      const hasRole = fullUser.roles?.some((role) => {
        // Check if role is super user role
        if (role.isSuperUser) return true;
        return requiredRoles.includes(role.name);
      });

      if (hasRole) {
        return true;
      }
    }

    // Check permission if required
    if (requiredPermission) {
      const hasPermission = fullUser.roles?.some((role) => {
        // Check if role is super user role
        if (role.isSuperUser) return true;

        return role.permissions?.some(
          (permission) =>
            permission.resource === requiredPermission.resource &&
            permission.action === requiredPermission.action,
        );
      });

      if (!hasPermission) {
        throw new ForbiddenException(
          `You don't have permission to ${requiredPermission.action} on ${requiredPermission.resource}`,
        );
      }

      return true;
    }

    throw new ForbiddenException('Access denied');
  }
}
