import { userRepository } from '../repositories/UserRepository';
import { User } from '../models/User';
import { comparePassword, generateToken, generateRefreshToken, verifyRefreshToken, hashPassword } from '../utils/helpers';
import { redisClient } from '../config/redis';
import { UnauthorizedError, BadRequestError, ConflictError, NotFoundError } from '../utils/errors';
import { JwtPayload } from '../types';
import { logger } from '../utils/logger';

export interface RegisterDto {
  username: string;
  email: string;
  password: string;
  phone?: string;
  nickname?: string;
}

export interface LoginDto {
  username: string;
  password: string;
}

export interface TokenResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: string;
}

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  phone: string | null;
  nickname: string | null;
  avatar: string | null;
  roleId: number | null;
  role?: {
    id: number;
    name: string;
    code: string;
  };
  permissions?: string[];
  isActive: boolean;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
}

class AuthService {
  async register(dto: RegisterDto): Promise<User> {
    const [usernameExists, emailExists] = await Promise.all([
      userRepository.existsByUsername(dto.username),
      userRepository.existsByEmail(dto.email),
    ]);

    if (usernameExists) {
      throw new ConflictError('Username already exists', 'USERNAME_EXISTS');
    }

    if (emailExists) {
      throw new ConflictError('Email already exists', 'EMAIL_EXISTS');
    }

    if (dto.phone) {
      const phoneExists = await userRepository.existsByPhone(dto.phone);
      if (phoneExists) {
        throw new ConflictError('Phone number already exists', 'PHONE_EXISTS');
      }
    }

    const user = await userRepository.create({
      username: dto.username,
      email: dto.email,
      password: dto.password,
      phone: dto.phone,
      nickname: dto.nickname,
      isActive: true,
      roleId: 2,
    });

    logger.info('User registered successfully', { userId: user.id, username: user.username });

    return user;
  }

  async login(dto: LoginDto, ip: string): Promise<TokenResponse & { user: UserProfile }> {
    const user = await userRepository.findByUsernameOrEmail(dto.username, dto.username);
    
    if (!user) {
      throw new UnauthorizedError('Invalid username or password', 'INVALID_CREDENTIALS');
    }

    if (!user.isActive) {
      throw new UnauthorizedError('Account is disabled', 'ACCOUNT_DISABLED');
    }

    const isPasswordValid = await comparePassword(dto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid username or password', 'INVALID_CREDENTIALS');
    }

    await userRepository.updateLastLogin(user.id, ip);

    const payload: JwtPayload = {
      userId: user.id,
      username: user.username,
      roleId: user.roleId,
    };

    const accessToken = generateToken(payload);
    const refreshToken = generateRefreshToken(payload);

    await redisClient.set(`refresh:${user.id}`, refreshToken, 30 * 24 * 60 * 60);

    const permissions = user.role?.permissions?.map((p) => `${p.resource}:${p.action}`) || [];

    logger.info('User logged in successfully', { userId: user.id, username: user.username, ip });

    return {
      accessToken,
      refreshToken,
      expiresIn: 7 * 24 * 60 * 60,
      tokenType: 'Bearer',
      user: this.mapToProfile(user, permissions),
    };
  }

  async refreshToken(refreshToken: string): Promise<TokenResponse> {
    try {
      const decoded = verifyRefreshToken(refreshToken);
      
      const storedRefreshToken = await redisClient.get(`refresh:${decoded.userId}`);
      if (!storedRefreshToken || storedRefreshToken !== refreshToken) {
        throw new UnauthorizedError('Invalid refresh token', 'INVALID_REFRESH_TOKEN');
      }

      const user = await userRepository.findById(decoded.userId);
      if (!user || !user.isActive) {
        throw new UnauthorizedError('User not found or disabled', 'USER_NOT_FOUND');
      }

      const payload: JwtPayload = {
        userId: user.id,
        username: user.username,
        roleId: user.roleId,
      };

      const newAccessToken = generateToken(payload);
      const newRefreshToken = generateRefreshToken(payload);

      await redisClient.set(`refresh:${user.id}`, newRefreshToken, 30 * 24 * 60 * 60);

      return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
        expiresIn: 7 * 24 * 60 * 60,
        tokenType: 'Bearer',
      };
    } catch (error) {
      throw new UnauthorizedError('Invalid refresh token', 'INVALID_REFRESH_TOKEN');
    }
  }

  async logout(userId: number, token: string): Promise<void> {
    const tokenParts = token.split(' ');
    const accessToken = tokenParts.length > 1 ? tokenParts[1] : token;

    const decoded = verifyRefreshToken(accessToken);
    const expiresIn = decoded.exp ? decoded.exp - Math.floor(Date.now() / 1000) : 3600;

    await Promise.all([
      redisClient.set(`blacklist:${accessToken}`, '1', Math.max(expiresIn, 0)),
      redisClient.del(`refresh:${userId}`),
    ]);

    logger.info('User logged out successfully', { userId });
  }

  async getCurrentUser(userId: number): Promise<UserProfile> {
    const user = await userRepository.findByIdWithRelations(userId);
    if (!user) {
      throw new NotFoundError('User not found', 'USER_NOT_FOUND');
    }

    const permissions = user.role?.permissions?.map((p) => `${p.resource}:${p.action}`) || [];

    return this.mapToProfile(user, permissions);
  }

  async changePassword(userId: number, oldPassword: string, newPassword: string): Promise<void> {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found', 'USER_NOT_FOUND');
    }

    const isPasswordValid = await comparePassword(oldPassword, user.password);
    if (!isPasswordValid) {
      throw new BadRequestError('Old password is incorrect', 'INVALID_OLD_PASSWORD');
    }

    const hashedNewPassword = await hashPassword(newPassword);
    await userRepository.updatePassword(userId, hashedNewPassword);

    logger.info('Password changed successfully', { userId });
  }

  async resetPassword(email: string): Promise<void> {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      return;
    }

    const resetToken = Math.random().toString(36).substring(2, 15);
    await redisClient.set(`reset:${email}`, resetToken, 3600);

    logger.info('Password reset token generated', { userId: user.id, email });
  }

  private mapToProfile(user: User, permissions: string[]): UserProfile {
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      phone: user.phone,
      nickname: user.nickname,
      avatar: user.avatar,
      roleId: user.roleId,
      role: user.role
        ? {
            id: user.role.id,
            name: user.role.name,
            code: user.role.code,
          }
        : undefined,
      permissions,
      isActive: user.isActive,
      isEmailVerified: user.isEmailVerified,
      isPhoneVerified: user.isPhoneVerified,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
    };
  }
}

export const authService = new AuthService();

export default AuthService;
