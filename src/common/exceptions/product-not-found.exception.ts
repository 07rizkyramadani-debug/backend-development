import { NotFoundException } from '@nestjs/common';

export class ProductNotFoundException extends NotFoundException {
  constructor(id: number) {
    super(`Produk dengan ID ${id} tidak ditemukan`);
  }
}