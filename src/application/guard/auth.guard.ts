import {
  Injectable,
  CanActivate,
  ExecutionContext,
  Inject,
  Logger,
  UnauthorizedException
} from '@nestjs/common';
import { UserRepository } from '../../domain/adapter/repository/user.repository';
import { AuthService } from '../../domain/service/auth.service';

@Injectable()
export class AuthGuard implements CanActivate {
  private readonly logger = new Logger(AuthGuard.name);

  constructor(
    @Inject('UserRepository')
    private readonly userRepository: UserRepository,
    @Inject('AuthService')
    private readonly authService: AuthService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    
    const path = request.url;
    
    // Skip authentication for login endpoint
    if (path === '/auth/login') {
      return true;
    }

    // Check for JWT token in Authorization header
    const authHeader = request.headers['authorization'];
    if (!authHeader) {
      throw new UnauthorizedException('Authorization header missing');
    }

    // Extract token from "Bearer <token>" format
    const token = authHeader.replace('Bearer ', '').trim();
    if (!token) {
      throw new UnauthorizedException('Invalid token format');
    }

    try {
      // Validate token using AuthService
      const payload = await this.authService.validateToken(token);
      
      if (!payload) {
        throw new UnauthorizedException('Invalid token');
      }

      const userId = payload.sub;
      
      // Get user from repository
      const user = await this.userRepository.findById(userId);

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      if (!user.isActive) {
        throw new UnauthorizedException('User is not active');
      }

      // Attach user to request for use in other guards/decorators
      request.user = user;

      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      this.logger.error(`Authentication error: ${error.message}`);
      throw new UnauthorizedException('Invalid authentication credentials');
    }
  }
}
