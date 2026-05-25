import { Role } from '../../model/role.model';

export interface RoleRepository {
  save(role: Role): Promise<Role>;
  findById(id: string): Promise<Role | null>;
  findByIdWithPermissions(id: string): Promise<Role | null>;
  findByName(name: string): Promise<Role | null>;
  findAll(): Promise<Role[]>;
  delete(id: string): Promise<void>;
  assignPermissions(roleId: string, permissionIds: string[]): Promise<Role>;
  removePermissions(roleId: string, permissionIds: string[]): Promise<Role>;
}
