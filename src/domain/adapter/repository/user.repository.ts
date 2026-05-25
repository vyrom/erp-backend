import { User } from '../../model/user.model';

export interface UserRepository {
  save(user: User): Promise<User>;
  findById(id: string): Promise<User | null>;
  findByIdWithRoles(id: string): Promise<User | null>;
  findByIdWithRolesAndPermissions(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findAll(): Promise<User[]>;
  delete(id: string): Promise<void>;
  assignRoles(userId: string, roleIds: string[]): Promise<User>;
  removeRoles(userId: string, roleIds: string[]): Promise<User>;
}
