import {
  Injectable,
  Inject,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService, JwtPayload } from '../auth.service';
import { UserService } from '../user.service';
import { User } from '../../model/user.model';

@Injectable()
export class AuthServiceImpl implements AuthService {
  private readonly logger = new Logger(AuthServiceImpl.name);

  constructor(
    @Inject('UserService')
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async login(email: string, password: string): Promise<{ user: User; accessToken: string }> {
    const user = await this.userService.validateCredentials(email, password);
    
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Generate JWT token
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
    };

    const accessToken = this.jwtService.sign(payload);

    // Get user with roles and permissions for the response
    const userWithPermissions = await this.userService.getUserWithRolesAndPermissions(user.id);
    
    return {
      user: userWithPermissions,
      accessToken,
    };
  }

  async validateUser(userId: string): Promise<User | null> {
    try {
      const user = await this.userService.getUser(userId);
      if (!user || !user.isActive) {
        return null;
      }
      return user;
    } catch {
      return null;
    }
  }

  async validateToken(token: string): Promise<JwtPayload | null> {
    try {
      const payload = this.jwtService.verify<JwtPayload>(token);
      return payload;
    } catch (error) {
      this.logger.debug(`Token validation failed: ${error.message}`);
      return null;
    }
  }
}
