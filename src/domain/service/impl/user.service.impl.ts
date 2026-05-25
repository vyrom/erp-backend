import {
  Injectable,
  Inject,
  NotFoundException,
  ConflictException,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import * as bcrypt from 'bcrypt';
import { UserService } from '../user.service';
import { UserRepository } from '../../adapter/repository/user.repository';
import { User } from '../../model/user.model';

@Injectable()
export class UserServiceImpl implements UserService {
  private readonly saltRounds = 10;

  constructor(
    @Inject('UserRepository')
    private readonly userRepository: UserRepository,
  ) {}

  async createUser(
    email: string,
    password: string,
    firstName: string,
    lastName: string,
    phone?: string,
  ): Promise<User> {
    // Check if user with email already exists
    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw new ConflictException(`User with email "${email}" already exists`);
    }

    const hashedPassword = await bcrypt.hash(password, this.saltRounds);

    const user = new User();
    user.id = uuidv4();
    user.email = email;
    user.password = hashedPassword;
    user.firstName = firstName;
    user.lastName = lastName;
    user.phone = phone;
    user.isActive = true;
    user.isSuperUser = false;

    try {
      return await this.userRepository.save(user);
    } catch (error: any) {
      if (error.code === '23505') {
        throw new ConflictException(
          `User with email "${email}" already exists`,
        );
      }
      throw error;
    }
  }

  async getUser(id: string): Promise<User> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return user;
  }

  async getUserWithRoles(id: string): Promise<User> {
    const user = await this.userRepository.findByIdWithRoles(id);
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return user;
  }

  async getUserWithRolesAndPermissions(id: string): Promise<User> {
    const user = await this.userRepository.findByIdWithRolesAndPermissions(id);
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return user;
  }

  async getUserByEmail(email: string): Promise<User> {
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new NotFoundException(`User with email "${email}" not found`);
    }
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return this.userRepository.findAll();
  }

  async updateUser(
    id: string,
    firstName?: string,
    lastName?: string,
    phone?: string,
    isActive?: boolean,
    isSuperUser?: boolean,
  ): Promise<User> {
    const user = await this.getUser(id);

    if (firstName !== undefined) user.firstName = firstName;
    if (lastName !== undefined) user.lastName = lastName;
    if (phone !== undefined) user.phone = phone;
    if (isActive !== undefined) user.isActive = isActive;
    if (isSuperUser !== undefined) user.isSuperUser = isSuperUser;

    return this.userRepository.save(user);
  }

  async updatePassword(
    id: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<User> {
    const user = await this.getUser(id);

    // Verify current password
    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    // Hash and set new password
    user.password = await bcrypt.hash(newPassword, this.saltRounds);
    return this.userRepository.save(user);
  }

  async deleteUser(id: string): Promise<void> {
    const user = await this.getUser(id);
    await this.userRepository.delete(user.id);
  }

  async assignRoles(userId: string, roleIds: string[]): Promise<User> {
    // Verify user exists
    await this.getUser(userId);

    try {
      return await this.userRepository.assignRoles(userId, roleIds);
    } catch (error: any) {
      throw new BadRequestException(
        `Failed to assign roles: ${error.message}`,
      );
    }
  }

  async removeRoles(userId: string, roleIds: string[]): Promise<User> {
    // Verify user exists
    await this.getUser(userId);

    try {
      return await this.userRepository.removeRoles(userId, roleIds);
    } catch (error: any) {
      throw new BadRequestException(
        `Failed to remove roles: ${error.message}`,
      );
    }
  }

  async validateCredentials(
    email: string,
    password: string,
  ): Promise<User | null> {
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      return null;
    }

    if (!user.isActive) {
      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return null;
    }

    return user;
  }
}
