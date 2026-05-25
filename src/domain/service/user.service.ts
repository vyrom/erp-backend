import { User } from '../model/user.model';

export interface UserService {
  createUser(
    email: string,
    password: string,
    firstName: string,
    lastName: string,
    phone?: string,
  ): Promise<User>;
  getUser(id: string): Promise<User>;
  getUserWithRoles(id: string): Promise<User>;
  getUserWithRolesAndPermissions(id: string): Promise<User>;
  getUserByEmail(email: string): Promise<User>;
  getAllUsers(): Promise<User[]>;
  updateUser(
    id: string,
    firstName?: string,
    lastName?: string,
    phone?: string,
    isActive?: boolean,
    isSuperUser?: boolean,
  ): Promise<User>;
  updatePassword(id: string, currentPassword: string, newPassword: string): Promise<User>;
  deleteUser(id: string): Promise<void>;
  assignRoles(userId: string, roleIds: string[]): Promise<User>;
  removeRoles(userId: string, roleIds: string[]): Promise<User>;
  validateCredentials(email: string, password: string): Promise<User | null>;
}
