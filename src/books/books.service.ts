
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull, DataSource } from 'typeorm';

import { Book } from './entities/book-entity.js';
import { Author } from '../author/entities/author.entity.js';
import { BookAuthor } from '../book_authors/entities/book_authors.entity.js';
import { CreateBookDto } from './dto/create-book.dto.js';

@Injectable()
export class BooksService {
  constructor(
    @InjectRepository(Book)
    private readonly booksRepository: Repository<Book>,

    @InjectRepository(Author)
    private readonly authorsRepository: Repository<Author>,

    private readonly dataSource: DataSource,
  ) {}

  async findAll(): Promise<Book[]> {
    return this.booksRepository.find({
      where: { deletedAt: IsNull() },
      relations: {
        category: true,
        publisher: true,
        bookAuthors: {
          author: true,
        },
      },
      order: { createdAt: 'DESC' },
    });
  }

  async create(dto: CreateBookDto): Promise<Book> {
    // Buku + relasi author disimpan dalam satu transaksi.
    // Jika penyimpanan relasi gagal, data buku ikut dibatalkan (ROLLBACK).
    const savedId = await this.dataSource.transaction(async (manager) => {
      // Mencari author berdasarkan ID
      const author = await manager.findOneBy(Author, { id: dto.author });

      if (!author) {
        throw new NotFoundException(
          `Author with ID ${dto.author} not found`,
        );
      }

      // Membuat & menyimpan data buku
      const newBook = manager.create(Book, {
        title: dto.title,
        isbn: dto.isbn,
        publishedYear: dto.publishedYear,
        ...(dto.price !== undefined ? { price: dto.price } : {}),
        ...(dto.stock !== undefined ? { stock: dto.stock } : {}),
      });

      const savedBook = await manager.save(newBook);

      // Membuat & menyimpan relasi buku dengan author (tabel book_authors)
      const bookAuthor = manager.create(BookAuthor, {
        book: savedBook,
        author,
      });

      await manager.save(bookAuthor);

      return savedBook.id;
    });

    // Mengembalikan buku beserta relasinya (setelah COMMIT)
    return this.findById(savedId);
  }

  async findById(id: string): Promise<Book> {
    const book = await this.booksRepository.findOne({
      where: { id },
      relations: {
        category: true,
        publisher: true,
        bookAuthors: {
          author: true,
        },
      },
    });

    if (!book) {
      throw new NotFoundException(`Book with ID ${id} not found`);
    }

    return book;
  }

  async update(id: string, dto: CreateBookDto): Promise<Book> {
    // Update buku + relasi author dalam satu transaksi
    await this.dataSource.transaction(async (manager) => {
      const book = await manager.findOne(Book, { where: { id } });

      if (!book) {
        throw new NotFoundException(`Book with ID ${id} not found`);
      }

      book.title = dto.title;
      book.isbn = dto.isbn;
      book.publishedYear = dto.publishedYear;

      if (dto.price !== undefined) {
        book.price = dto.price;
      }

      if (dto.stock !== undefined) {
        book.stock = dto.stock;
      }

      if (dto.author) {
        const author = await manager.findOneBy(Author, { id: dto.author });

        if (!author) {
          throw new NotFoundException(
            `Author with ID ${dto.author} not found`,
          );
        }

        // Mencari relasi buku dan author
        const existingRelation = await manager.findOne(BookAuthor, {
          where: { book_id: id },
        });

        if (existingRelation) {
          existingRelation.author = author;
          existingRelation.author_id = author.id;

          await manager.save(existingRelation);
        } else {
          const newRelation = manager.create(BookAuthor, {
            book,
            author,
          });

          await manager.save(newRelation);
        }
      }

      await manager.save(book);
    });

    return this.findById(id);
  }

  async remove(id: string): Promise<void> {
    const book = await this.findById(id);
    await this.booksRepository.softRemove(book);
  }
}
