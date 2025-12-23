import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { Role } from './enums/role.enum';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async seedUsers(): Promise<void> {
    const seedData = [
      {
        firstName: 'John',
        lastName: 'Admin',
        role: Role.ADMIN,
        email: 'admin@example.com',
        password: 'password@123',
      },
      {
        firstName: 'Jane',
        lastName: 'User',
        role: Role.NON_ADMIN,
        email: 'user@example.com',
        password: 'password123',
      },
    ];

    for (const userData of seedData) {
      const existingUser = await this.userRepository.findOne({
        where: { email: userData.email },
      });

      if (!existingUser) {
        const hashedPassword = await bcrypt.hash(userData.password, 10);
        await this.userRepository.save({
          ...userData,
          password: hashedPassword,
        });
      }
    }
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { email } });
  }

  async findById(id: number): Promise<User | null> {
    return this.userRepository.findOne({ where: { id } });
  }
}
