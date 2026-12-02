import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Order } from './entities/orders.entity.js';
import { Customer } from '../customers/entities/customers.entity.js';
import { OrderItem } from '../orders_items/entities/orders_items.entity.js';
import { Book } from '../books/entities/book-entity.js';

import { OrdersService } from './orders.service.js';
import { OrdersController } from './orders.controller.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, OrderItem, Customer, Book]),
  ],
  controllers: [OrdersController],
  providers: [OrdersService],
  exports: [TypeOrmModule, OrdersService],
})
export class OrdersModule {}