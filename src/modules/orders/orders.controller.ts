import { Controller, Get, Post, Body } from '@nestjs/common';
import { OrdersService, type Order } from './orders.service.js';

// Bentuk body request pembuatan order
interface CreateOrderDto {
  userId: number;
  productId: number;
  quantity: number;
}

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  findAll(): Order[] {
    return this.ordersService.findAll();
  }

  @Post()
  create(@Body() dto: CreateOrderDto): Order {
    return this.ordersService.create(dto.userId, dto.productId, dto.quantity);
  }
}