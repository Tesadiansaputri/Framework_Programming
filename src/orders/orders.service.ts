import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not, DataSource } from 'typeorm';

import { Order } from './entities/orders.entity.js';
import { Customer } from '../customers/entities/customers.entity.js';
import { OrderItem } from '../orders_items/entities/orders_items.entity.js';
import { Book } from '../books/entities/book-entity.js';
import { CreateOrderDto } from './dto/create-order.dto.js';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,

    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,

    private readonly dataSource: DataSource,
  ) {}

  // POST membuat order menggunakan TypeORM Transaction (DataSource.transaction)
  // Semua operasi di bawah memakai `manager` milik transaksi.
  // Jika ada exception, TypeORM otomatis ROLLBACK; jika selesai tanpa error, COMMIT.
  async create(dto: CreateOrderDto) {
    return this.dataSource.transaction(async (manager) => {
      // 1. Mencari customer
      const customer = await manager.findOne(Customer, {
        where: { id: dto.customer_id },
      });

      if (!customer) {
        throw new NotFoundException('Customer tidak ditemukan');
      }

      // 2. Menentukan & memeriksa nomor order
      const orderNumber = dto.order_number ?? `ORD-${Date.now()}`;

      const existing = await manager.findOne(Order, {
        where: { order_number: orderNumber },
      });

      if (existing) {
        throw new ConflictException('Nomor order sudah digunakan');
      }

      // 3. Membuat order baru (total dihitung setelah semua item diproses)
      const order = manager.create(Order, {
        customer_id: dto.customer_id,
        order_number: orderNumber,
        status: 'pending',
        total_amount: 0,
      });

      const savedOrder = await manager.save(order);

      // 4. Memproses setiap buku: cek buku, kurangi stok secara atomik,
      //    lalu simpan order item
      let total = 0;
      const savedItems: OrderItem[] = [];

      for (const item of dto.items) {
        // Cari buku (buku yang sudah di-soft-delete tidak ikut ditemukan)
        const book = await manager.findOne(Book, {
          where: { id: item.book_id },
        });

        if (!book) {
          throw new NotFoundException(`Buku ${item.book_id} tidak ditemukan`);
        }

        if (!book.isAvailable) {
          throw new BadRequestException(
            `Buku "${book.title}" sedang tidak tersedia`,
          );
        }

        // Atomic update: stok hanya dikurangi jika masih mencukupi
        // pada saat perintah UPDATE dieksekusi (aman dari race condition)
        const stockResult = await manager
          .createQueryBuilder()
          .update(Book)
          .set({
            stock: () => 'stock - :quantity',
          })
          .where('id = :bookId', { bookId: item.book_id })
          .andWhere('stock >= :quantity', { quantity: item.quantity })
          .setParameters({ quantity: item.quantity })
          .execute();

        if (stockResult.affected !== 1) {
          throw new BadRequestException(
            `Stok buku "${book.title}" tidak mencukupi`,
          );
        }

        // Harga diambil dari database, bukan dari client
        const price = Number(book.price);
        const subtotal = price * item.quantity;
        total += subtotal;

        const orderItem = manager.create(OrderItem, {
          order_id: savedOrder.id,
          book_id: book.id,
          quantity: item.quantity,
          price,
          subtotal,
        });

        savedItems.push(await manager.save(orderItem));
      }

      // 5. Memperbarui total order
      savedOrder.total_amount = total;
      await manager.save(savedOrder);

      // 6. Mengembalikan hasil transaksi
      return {
        message: 'Order berhasil dibuat',
        data: {
          ...savedOrder,
          orderItems: savedItems,
        },
      };
    });
  }

  // GET semua orders
  async findAll() {
    return this.orderRepository.find({
      relations: {
        customer: true,
        orderItems: true,
        payment: true,
        shipment: true,
      },
      order: {
        created_at: 'DESC',
      },
    });
  }

  // GET order berdasarkan ID
  async findOne(id: string) {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: {
        customer: true,
        orderItems: true,
        payment: true,
        shipment: true,
      },
    });

    if (!order) {
      throw new NotFoundException('Order tidak ditemukan');
    }

    return order;
  }

  // PUT update order
  async update(id: string, data: Partial<Order>) {
    const order = await this.findOne(id);

    if (data.customer_id) {
      const customer = await this.customerRepository.findOne({
        where: { id: data.customer_id },
      });

      if (!customer) {
        throw new NotFoundException('Customer tidak ditemukan');
      }

      order.customer = customer;
      order.customer_id = data.customer_id;
    }

    if (data.order_number && data.order_number !== order.order_number) {
      const existing = await this.orderRepository.findOne({
        where: {
          order_number: data.order_number,
          id: Not(id),
        },
      });

      if (existing) {
        throw new ConflictException('Nomor order sudah digunakan');
      }

      order.order_number = data.order_number;
    }

    if (data.status !== undefined) {
      order.status = data.status;
    }

    if (data.total_amount !== undefined) {
      order.total_amount = Number(data.total_amount);
    }

    return this.orderRepository.save(order);
  }

  // DELETE order
  async remove(id: string) {
    const order = await this.findOne(id);

    await this.orderRepository.remove(order);

    return { message: 'Order berhasil dihapus' };
  }
}
