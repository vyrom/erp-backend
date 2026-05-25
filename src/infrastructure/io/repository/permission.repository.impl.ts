import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Permission } from '../../../domain/model/permission.model';
import { PermissionRepository } from '../../../domain/adapter/repository/permission.repository';

@Injectable()
export class PermissionRepositoryImpl implements PermissionRepository {
  private readonly repository: Repository<Permission>;

  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {
    this.repository = this.dataSource.getRepository(Permission);
  }

  async save(permission: Permission): Promise<Permission> {
    return this.repository.save(permission);
  }

  async findById(id: string): Promise<Permission | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findByName(name: string): Promise<Permission | null> {
    return this.repository.findOne({ where: { name } });
  }

  async findByResourceAndAction(
    resource: string,
    action: string,
  ): Promise<Permission | null> {
    return this.repository.findOne({
      where: { resource, action },
    });
  }

  async findAll(): Promise<Permission[]> {
    return this.repository.find({
      order: { resource: 'ASC', action: 'ASC' },
    });
  }

  async findByResource(resource: string): Promise<Permission[]> {
    return this.repository.find({
      where: { resource },
      order: { action: 'ASC' },
    });
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
