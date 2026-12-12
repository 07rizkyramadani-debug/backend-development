import {
  Injectable,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { ProductResponseDto } from './dto/product-response.dto.js';
import { plainToInstance } from 'class-transformer';
import { ProductNotFoundException } from '../common/exceptions/product-not-found.exception.js';
import { UserClientService } from '../common/clients/user-client.service.js';

export interface Product {
  id: number;
  name: string;
  slug: string;
  price: number;
  stock: number;
  category?: string;
  description?: string;
  createdBy?: number;
  createdAt: Date;
}

@Injectable()
export class ProductsService {
  private products: Product[] = [
    {
      id: 1,
      name: 'Laptop',
      slug: 'laptop',
      price: 15000000,
      stock: 10,
      category: 'electronics',
      description: 'Laptop gaming',
      createdAt: new Date(),
    },
  ];
  private nextId = 2;

  constructor(private readonly userClient: UserClientService) {}

  private toResponse(product: Product): ProductResponseDto {
    return plainToInstance(ProductResponseDto, product, {
      excludeExtraneousValues: true,
    });
  }

  async findAll(
    category?: string,
    minPrice?: number,
  ): Promise<ProductResponseDto[]> {
    return this.products
      .filter((p) => !category || p.category === category)
      .filter((p) => minPrice === undefined || p.price >= minPrice)
      .map((p) => this.toResponse(p));
  }

  async findOne(id: number): Promise<ProductResponseDto> {
    const product = this.products.find((p) => p.id === id);
    if (!product) {
      throw new ProductNotFoundException(id);
    }
    return this.toResponse(product);
  }

  async create(createProductDto: CreateProductDto): Promise<ProductResponseDto> {
    if (this.products.some((p) => p.slug === createProductDto.slug)) {
      throw new ConflictException('Slug sudah digunakan');
    }
    // Validasi pembuat produk lewat HTTP call ke User Service
    if (createProductDto.createdBy !== undefined) {
      const exists = await this.userClient.userExists(
        createProductDto.createdBy,
      );
      if (!exists) {
        throw new BadRequestException(
          `User dengan ID ${createProductDto.createdBy} tidak ditemukan`,
        );
      }
    }
    const product: Product = {
      id: this.nextId++,
      ...createProductDto,
      createdAt: new Date(),
    };
    this.products.push(product);
    return this.toResponse(product);
  }

  async update(
    id: number,
    updateProductDto: UpdateProductDto,
  ): Promise<ProductResponseDto> {
    const index = this.products.findIndex((p) => p.id === id);
    if (index === -1) {
      throw new ProductNotFoundException(id);
    }
    if (
      updateProductDto.slug &&
      this.products.some((p) => p.slug === updateProductDto.slug && p.id !== id)
    ) {
      throw new ConflictException('Slug sudah digunakan');
    }
    this.products[index] = { ...this.products[index], ...updateProductDto };
    return this.toResponse(this.products[index]);
  }

  async remove(id: number): Promise<void> {
    const index = this.products.findIndex((p) => p.id === id);
    if (index === -1) {
      throw new ProductNotFoundException(id);
    }
    this.products.splice(index, 1);
  }
}