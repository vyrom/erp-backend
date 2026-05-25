import { Role } from '../model/role.model';

export interface RoleService {
  createRole(
    name: string,
    description?: string,
    isSuperUser?: boolean,
  ): Promise<Role>;
  getRole(id: string): Promise<Role>;
  getRoleWithPermissions(id: string): Promise<Role>;
  getRoleByName(name: string): Promise<Role>;
  getAllRoles(): Promise<Role[]>;
  updateRole(
    id: string,
    name?: string,
    description?: string,
    isSuperUser?: boolean,
  ): Promise<Role>;
  deleteRole(id: string): Promise<void>;
  assignPermissions(roleId: string, permissionIds: string[]): Promise<Role>;
  removePermissions(roleId: string, permissionIds: string[]): Promise<Role>;
}
