import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToMany,
  JoinTable,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Role } from './role.model';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: false })
  isSuperUser: boolean; // Super user bypasses all permission checks

  @ManyToMany(() => Role, (role) => role.users, {
    cascade: true,
  })
  @JoinTable({
    name: 'user_roles',
    joinColumn: { name: 'user_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'role_id', referencedColumnName: 'id' },
  })
  roles: Role[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Helper method to check if user has a specific role
  hasRole(roleName: string): boolean {
    return this.roles?.some((role) => role.name === roleName) || false;
  }

  // Helper method to check if user has a specific permission
  hasPermission(resource: string, action: string): boolean {
    if (this.isSuperUser) return true;

    return (
      this.roles?.some((role) =>
        role.isSuperUser
          ? true
          : role.permissions?.some(
              (p) => p.resource === resource && p.action === action,
            ),
      ) || false
    );
  }

  // Get all permissions from all roles
  getAllPermissions(): Permission[] {
    const permissions: Permission[] = [];
    if (this.isSuperUser) return permissions; // Super user has all permissions

    this.roles?.forEach((role) => {
      if (role.isSuperUser) {
        return; // Role with super user has all permissions
      }
      role.permissions?.forEach((permission) => {
        if (!permissions.some((p) => p.id === permission.id)) {
          permissions.push(permission);
        }
      });
    });

    return permissions;
  }
}

// Import Permission type for getAllPermissions return type
import { Permission } from './permission.model';
