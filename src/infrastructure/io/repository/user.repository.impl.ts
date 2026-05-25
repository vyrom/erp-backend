import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { Repository, DataSource, In } from 'typeorm';
import { User } from '../../../domain/model/user.model';
import { UserRepository } from '../../../domain/adapter/repository/user.repository';

@Injectable()
export class UserRepositoryImpl implements UserRepository {
  private readonly repository: Repository<User>;

  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {
    this.repository = this.dataSource.getRepository(User);
  }

  async save(user: User): Promise<User> {
    return this.repository.save(user);
  }

  async findById(id: string): Promise<User | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findByIdWithRoles(id: string): Promise<User | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['roles'],
    });
  }

  async findByIdWithRolesAndPermissions(id: string): Promise<User | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['roles', 'roles.permissions'],
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.repository.findOne({ where: { email } });
  }

  async findAll(): Promise<User[]> {
    return this.repository.find({
      relations: ['roles'],
      order: { createdAt: 'DESC' },
    });
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }

  async assignRoles(userId: string, roleIds: string[]): Promise<User> {
    const user = await this.findByIdWithRoles(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Get existing role IDs
    const existingRoleIds = user.roles?.map((r) => r.id) || [];
    
    // Filter out roles that are already assigned
    const newRoleIds = roleIds.filter((id) => !existingRoleIds.includes(id));
    
    if (newRoleIds.length > 0) {
      await this.repository
        .createQueryBuilder()
        .relation(User, 'roles')
        .of(userId)
        .add(newRoleIds);
    }

    return this.findByIdWithRoles(userId) as Promise<User>;
  }

  async removeRoles(userId: string, roleIds: string[]): Promise<User> {
    await this.repository
      .createQueryBuilder()
      .relation(User, 'roles')
      .of(userId)
      .remove(roleIds);

    return this.findByIdWithRoles(userId) as Promise<User>;
  }
}
