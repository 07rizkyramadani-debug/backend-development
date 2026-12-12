import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateUserDto, UserRole } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { UserResponseDto } from './dto/user-response.dto.js';
import { plainToInstance } from 'class-transformer';
import { UserNotFoundException } from '../common/exceptions/user-not-found.exception.js';

export interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  role: string;
  createdAt: Date;
}

@Injectable()
export class UsersService {
  private users: User[] = [
    {
      id: 1,
      name: 'Administrator',
      email: 'admin@example.com',
      password: 'hashed_password',
      role: UserRole.ADMIN,
      createdAt: new Date(),
    },
  ];
  private nextId = 2;

  private toResponse(user: User): UserResponseDto {
    return plainToInstance(UserResponseDto, user, {
      excludeExtraneousValues: true,
    });
  }

  async findAll(): Promise<UserResponseDto[]> {
    return this.users.map((user) => this.toResponse(user));
  }

  async findOne(id: number): Promise<UserResponseDto> {
    const user = this.users.find((u) => u.id === id);
    if (!user) {
      throw new UserNotFoundException(id);
    }
    return this.toResponse(user);
  }

  async findByEmail(email: string): Promise<User | undefined> {
    return this.users.find((u) => u.email === email);
  }

  // Login simulasi: cek email dan password, lalu kembalikan token palsu.
  // Dalam implementasi nyata, password di-hash dan token berupa JWT.
  async login(
    loginDto: LoginDto,
  ): Promise<{ accessToken: string; user: UserResponseDto }> {
    const user = await this.findByEmail(loginDto.email);
    if (!user || user.password !== loginDto.password) {
      throw new UnauthorizedException('Email atau password salah');
    }
    const payload = { sub: user.id, email: user.email, role: user.role };
    const accessToken =
      'simulated-token.' +
      Buffer.from(JSON.stringify(payload)).toString('base64');
    return { accessToken, user: this.toResponse(user) };
  }

  async create(createUserDto: CreateUserDto): Promise<UserResponseDto> {
    const existing = this.users.find((u) => u.email === createUserDto.email);
    if (existing) {
      throw new ConflictException('Email sudah terdaftar');
    }
    const user: User = {
      id: this.nextId++,
      name: createUserDto.name,
      email: createUserDto.email,
      password: createUserDto.password, // Simulasi, seharusnya di-hash
      role: createUserDto.role || UserRole.USER,
      createdAt: new Date(),
    };
    this.users.push(user);
    return this.toResponse(user);
  }

  async update(
    id: number,
    updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    const index = this.users.findIndex((u) => u.id === id);
    if (index === -1) {
      throw new UserNotFoundException(id);
    }
    if (updateUserDto.email) {
      const duplicate = this.users.find(
        (u) => u.email === updateUserDto.email && u.id !== id,
      );
      if (duplicate) {
        throw new ConflictException('Email sudah terdaftar');
      }
    }
    this.users[index] = { ...this.users[index], ...updateUserDto };
    return this.toResponse(this.users[index]);
  }

  async remove(id: number): Promise<void> {
    const index = this.users.findIndex((u) => u.id === id);
    if (index === -1) {
      throw new UserNotFoundException(id);
    }
    this.users.splice(index, 1);
  }
}