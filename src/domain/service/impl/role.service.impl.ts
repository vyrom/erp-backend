import {
  Injectable,
  Inject,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { RoleService } from '../role.service';
import { RoleRepository } from '../../adapter/repository/role.repository';
import { Role } from '../../model/role.model';

@Injectable()
export class RoleServiceImpl implements RoleService {
  constructor(
    @Inject('RoleRepository')
    private readonly roleRepository: RoleRepository,
  ) {}

  async createRole(
    name: string,
    description?: string,
    isSuperUser?: boolean,
  ): Promise<Role> {
    // Check if role with name already exists
    const existingRole = await this.roleRepository.findByName(name);
    if (existingRole) {
      throw new ConflictException(`Role with name "${name}" already exists`);
    }

    const role = new Role();
    role.id = uuidv4();
    role.name = name;
    role.description = description;
    role.isSuperUser = isSuperUser || false;

    try {
      return await this.roleRepository.save(role);
    } catch (error: any) {
      if (error.code === '23505') {
        throw new ConflictException(`Role with name "${name}" already exists`);
      }
      throw error;
    }
  }

  async getRole(id: string): Promise<Role> {
    const role = await this.roleRepository.findById(id);
    if (!role) {
      throw new NotFoundException(`Role with ID ${id} not found`);
    }
    return role;
  }

  async getRoleWithPermissions(id: string): Promise<Role> {
    const role = await this.roleRepository.findByIdWithPermissions(id);
    if (!role) {
      throw new NotFoundException(`Role with ID ${id} not found`);
    }
    return role;
  }

  async getRoleByName(name: string): Promise<Role> {
    const role = await this.roleRepository.findByName(name);
    if (!role) {
      throw new NotFoundException(`Role with name "${name}" not found`);
    }
    return role;
  }

  async getAllRoles(): Promise<Role[]> {
    return this.roleRepository.findAll();
  }

  async updateRole(
    id: string,
    name?: string,
    description?: string,
    isSuperUser?: boolean,
  ): Promise<Role> {
    const role = await this.getRole(id);

    if (name !== undefined) {
      // Check if new name already exists
      const existingRole = await this.roleRepository.findByName(name);
      if (existingRole && existingRole.id !== id) {
        throw new ConflictException(`Role with name "${name}" already exists`);
      }
      role.name = name;
    }
    if (description !== undefined) role.description = description;
    if (isSuperUser !== undefined) role.isSuperUser = isSuperUser;

    return this.roleRepository.save(role);
  }

  async deleteRole(id: string): Promise<void> {
    const role = await this.getRole(id);
    await this.roleRepository.delete(role.id);
  }

  async assignPermissions(
    roleId: string,
    permissionIds: string[],
  ): Promise<Role> {
    // Verify role exists
    await this.getRole(roleId);

    try {
      return await this.roleRepository.assignPermissions(roleId, permissionIds);
    } catch (error: any) {
      throw new BadRequestException(
        `Failed to assign permissions: ${error.message}`,
      );
    }
  }

  async removePermissions(
    roleId: string,
    permissionIds: string[],
  ): Promise<Role> {
    // Verify role exists
    await this.getRole(roleId);

    try {
      return await this.roleRepository.removePermissions(
        roleId,
        permissionIds,
      );
    } catch (error: any) {
      throw new BadRequestException(
        `Failed to remove permissions: ${error.message}`,
      );
    }
  }
}
