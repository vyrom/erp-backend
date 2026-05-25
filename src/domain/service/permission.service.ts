import { Permission } from '../model/permission.model';

export interface PermissionService {
  createPermission(
    name: string,
    resource: string,
    action: string,
    description?: string,
  ): Promise<Permission>;
  getPermission(id: string): Promise<Permission>;
  getPermissionByName(name: string): Promise<Permission>;
  getPermissionByResourceAndAction(
    resource: string,
    action: string,
  ): Promise<Permission>;
  getAllPermissions(): Promise<Permission[]>;
  getPermissionsByResource(resource: string): Promise<Permission[]>;
  updatePermission(
    id: string,
    name?: string,
    description?: string,
  ): Promise<Permission>;
  deletePermission(id: string): Promise<void>;
}
