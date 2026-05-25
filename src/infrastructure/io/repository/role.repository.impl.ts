import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Role } from '../../../domain/model/role.model';
import { RoleRepository } from '../../../domain/adapter/repository/role.repository';

@Injectable()
export class RoleRepositoryImpl implements RoleRepository {
  private readonly repository: Repository<Role>;

  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {
    this.repository = this.dataSource.getRepository(Role);
  }

  async save(role: Role): Promise<Role> {
    return this.repository.save(role);
  }

  async findById(id: string): Promise<Role | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findByIdWithPermissions(id: string): Promise<Role | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['permissions'],
    });
  }

  async findByName(name: string): Promise<Role | null> {
    return this.repository.findOne({
      where: { name },
      relations: ['permissions'],
    });
  }

  async findAll(): Promise<Role[]> {
    return this.repository.find({
      relations: ['permissions'],
      order: { name: 'ASC' },
    });
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }

  async assignPermissions(
    roleId: string,
    permissionIds: string[],
  ): Promise<Role> {
    const role = await this.findByIdWithPermissions(roleId);
    if (!role) {
      throw new Error('Role not found');
    }

    // Get existing permission IDs
    const existingPermissionIds = role.permissions?.map((p) => p.id) || [];

    // Filter out permissions that are already assigned
    const newPermissionIds = permissionIds.filter(
      (id) => !existingPermissionIds.includes(id),
    );

    if (newPermissionIds.length > 0) {
      await this.repository
        .createQueryBuilder()
        .relation(Role, 'permissions')
        .of(roleId)
        .add(newPermissionIds);
    }

    return this.findByIdWithPermissions(roleId) as Promise<Role>;
  }

  async removePermissions(
    roleId: string,
    permissionIds: string[],
  ): Promise<Role> {
    await this.repository
      .createQueryBuilder()
      .relation(Role, 'permissions')
      .of(roleId)
      .remove(permissionIds);

    return this.findByIdWithPermissions(roleId) as Promise<Role>;
  }
}
