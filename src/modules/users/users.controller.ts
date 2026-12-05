import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  ParseIntPipe,
} from '@nestjs/common';
import { UsersService, type User } from './users.service.js';
@Controller('users')
export class UsersController {
  // Dependency Injection: NestJS otomatis menyuntik instance UsersService
  constructor(private readonly usersService: UsersService) {}
  @Get()
  findAll(): User[] {
    return this.usersService.findAll();
  }
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): User {
    return this.usersService.findOne(id);
  }
  @Post()
  create(@Body() createUserDto: Omit<User, 'id'>): User {
    return this.usersService.create(createUserDto);
  }
}
