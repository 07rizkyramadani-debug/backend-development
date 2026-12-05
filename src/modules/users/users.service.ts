import { Injectable, NotFoundException } from '@nestjs/common';
// Kontrak data User (pengganti Model Eloquent di Laravel)
export interface User {
  id: number;
  name: string;
  email: string;
}
@Injectable()
export class UsersService {
  // Penyimpanan sementara di memori (database menyusul di pertemuan berikutnya)
  private users: User[] = [
    { id: 1, name: 'Andi Wijaya', email: 'andi@example.com' },
    { id: 2, name: 'Budi Santoso', email: 'budi@example.com' },
  ];
  findAll(): User[] {
    return this.users;
  }
  findOne(id: number): User {
    const user = this.users.find((u) => u.id === id);
    if (!user) {
      throw new NotFoundException(`User dengan id ${id} tidak ditemukan`);
    }
    return user;
  }
  create(data: Omit<User, 'id'>): User {
    const newUser: User = { id: this.users.length + 1, ...data };
    this.users.push(newUser);
    return newUser;
  }
}
