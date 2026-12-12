import { Module } from '@nestjs/common';
import { ProductsService } from './products.service.js';
import { ProductsController } from './products.controller.js';
import { UserClientService } from '../common/clients/user-client.service.js';

@Module({
  controllers: [ProductsController],
  providers: [ProductsService, UserClientService],
})
export class ProductsModule {}