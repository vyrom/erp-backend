import { User } from '../model/user.model';

export interface JwtPayload {
  sub: string;
  email: string;
  iat?: number;
  exp?: number;
}

export interface AuthService {
  login(email: string, password: string): Promise<{ user: User; accessToken: string }>;
  validateUser(userId: string): Promise<User | null>;
  validateToken(token: string): Promise<JwtPayload | null>;
}
