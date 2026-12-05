import { Injectable, NotFoundException } from '@nestjs/common';

export interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
}

@Injectable()
export class ProductsService {
  private products: Product[] = [
    { id: 1, name: 'Laptop', price: 15000000, stock: 10 },
    { id: 2, name: 'Mouse', price: 150000, stock: 50 },
  ];

  findAll(): Product[] {
    return this.products;
  }

  findOne(id: number): Product {
    const product = this.products.find((p) => p.id === id);
    if (!product) {
      throw new NotFoundException(`Product dengan id ${id} tidak ditemukan`);
    }
    return product;
  }

  create(data: Omit<Product, 'id'>): Product {
    const newProduct: Product = { id: this.products.length + 1, ...data };
    this.products.push(newProduct);
    return newProduct;
  }
}