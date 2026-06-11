import { Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import { User } from '../models/User';
import { BaseRepository } from './BaseRepository';

export class UserRepository extends BaseRepository<User> {
  constructor() {
    super(AppDataSource.getRepository(User));
  }

  async findByUsername(username: string): Promise<User | null> {
    return this.repository.findOne({
      where: { username },
      relations: ['role', 'role.permissions'],
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.repository.findOne({
      where: { email },
      relations: ['role', 'role.permissions'],
    });
  }

  async findByUsernameOrEmail(username: string, email: string): Promise<User | null> {
    return this.repository.findOne({
      where: [{ username }, { email }],
      relations: ['role', 'role.permissions'],
    });
  }

  async findByPhone(phone: string): Promise<User | null> {
    return this.repository.findOne({
      where: { phone },
      relations: ['role', 'role.permissions'],
    });
  }

  async findByIdWithRelations(id: number): Promise<User | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['role', 'role.permissions'],
    });
  }

  async existsByUsername(username: string): Promise<boolean> {
    return this.exists({ username } as any);
  }

  async existsByEmail(email: string): Promise<boolean> {
    return this.exists({ email } as any);
  }

  async existsByPhone(phone: string): Promise<boolean> {
    return this.exists({ phone } as any);
  }

  async updateLastLogin(id: number, ip: string): Promise<void> {
    await this.repository.update(id, {
      lastLoginAt: new Date(),
      lastLoginIp: ip,
    });
  }

  async updatePassword(id: number, password: string): Promise<void> {
    await this.repository.update(id, { password });
  }

  async verifyEmail(id: number): Promise<void> {
    await this.repository.update(id, { isEmailVerified: true });
  }

  async verifyPhone(id: number): Promise<void> {
    await this.repository.update(id, { isPhoneVerified: true });
  }

  async findActiveUsers(): Promise<User[]> {
    return this.repository.find({
      where: { isActive: true },
      relations: ['role'],
    });
  }
}

export const userRepository = new UserRepository();

export default UserRepository;
