import { SetMetadata } from '@nestjs/common';

export const PERMISSION_KEY = 'permission';
export const ROLES_KEY = 'roles';

// Decorator to require specific permission (resource + action)
export const RequirePermission = (resource: string, action: string) =>
  SetMetadata(PERMISSION_KEY, { resource, action });

// Decorator to require specific roles
export const RequireRoles = (...roles: string[]) =>
  SetMetadata(ROLES_KEY, roles);
