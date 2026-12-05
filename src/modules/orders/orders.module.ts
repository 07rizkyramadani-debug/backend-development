import { Module } from '@nestjs/common';
import { OrdersController } from './orders.controller.js';
import { OrdersService } from './orders.service.js';
import { UsersModule } from '../users/users.module.js';
import { ProductsModule } from '../products/products.module.js';

@Module({
  imports: [UsersModule, ProductsModule], // ambil service yang di-export kedua modul
  controllers: [OrdersController],
  providers: [OrdersService],
})
export class OrdersModule {}