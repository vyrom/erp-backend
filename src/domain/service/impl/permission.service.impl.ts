import {
  Injectable,
  Inject,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { PermissionService } from '../permission.service';
import { PermissionRepository } from '../../adapter/repository/permission.repository';
import { Permission } from '../../model/permission.model';

@Injectable()
export class PermissionServiceImpl implements PermissionService {
  constructor(
    @Inject('PermissionRepository')
    private readonly permissionRepository: PermissionRepository,
  ) {}

  async createPermission(
    name: string,
    resource: string,
    action: string,
    description?: string,
  ): Promise<Permission> {
    // Check if permission with name already exists
    const existingByName = await this.permissionRepository.findByName(name);
    if (existingByName) {
      throw new ConflictException(
        `Permission with name "${name}" already exists`,
      );
    }

    // Check if permission with resource+action already exists
    const existingByResourceAction =
      await this.permissionRepository.findByResourceAndAction(resource, action);
    if (existingByResourceAction) {
      throw new ConflictException(
        `Permission for resource "${resource}" and action "${action}" already exists`,
      );
    }

    const permission = new Permission();
    permission.id = uuidv4();
    permission.name = name;
    permission.resource = resource;
    permission.action = action;
    permission.description = description;

    try {
      return await this.permissionRepository.save(permission);
    } catch (error: any) {
      if (error.code === '23505') {
        throw new ConflictException(
          `Permission with name "${name}" already exists`,
        );
      }
      throw error;
    }
  }

  async getPermission(id: string): Promise<Permission> {
    const permission = await this.permissionRepository.findById(id);
    if (!permission) {
      throw new NotFoundException(`Permission with ID ${id} not found`);
    }
    return permission;
  }

  async getPermissionByName(name: string): Promise<Permission> {
    const permission = await this.permissionRepository.findByName(name);
    if (!permission) {
      throw new NotFoundException(`Permission with name "${name}" not found`);
    }
    return permission;
  }

  async getPermissionByResourceAndAction(
    resource: string,
    action: string,
  ): Promise<Permission> {
    const permission =
      await this.permissionRepository.findByResourceAndAction(resource, action);
    if (!permission) {
      throw new NotFoundException(
        `Permission for resource "${resource}" and action "${action}" not found`,
      );
    }
    return permission;
  }

  async getAllPermissions(): Promise<Permission[]> {
    return this.permissionRepository.findAll();
  }

  async getPermissionsByResource(resource: string): Promise<Permission[]> {
    return this.permissionRepository.findByResource(resource);
  }

  async updatePermission(
    id: string,
    name?: string,
    description?: string,
  ): Promise<Permission> {
    const permission = await this.getPermission(id);

    if (name !== undefined) {
      // Check if new name already exists
      const existingByName = await this.permissionRepository.findByName(name);
      if (existingByName && existingByName.id !== id) {
        throw new ConflictException(
          `Permission with name "${name}" already exists`,
        );
      }
      permission.name = name;
    }
    if (description !== undefined) {
      permission.description = description;
    }

    return this.permissionRepository.save(permission);
  }

  async deletePermission(id: string): Promise<void> {
    const permission = await this.getPermission(id);
    await this.permissionRepository.delete(permission.id);
  }
}
