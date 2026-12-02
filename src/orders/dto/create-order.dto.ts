import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class OrderItemDto {
  @IsUUID('all', { message: 'book_id harus berupa UUID yang valid' })
  book_id: string;

  @IsInt({ message: 'Quantity harus berupa bilangan bulat' })
  @Min(1, { message: 'Quantity minimal 1' })
  quantity: number;
}

export class CreateOrderDto {
  @IsUUID('all', { message: 'customer_id harus berupa UUID yang valid' })
  customer_id: string;

  // Opsional: jika kosong, nomor order dibuat otomatis oleh service
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Nomor order tidak boleh kosong' })
  @MaxLength(50)
  order_number?: string;

  @IsArray({ message: 'items harus berupa array' })
  @ArrayMinSize(1, { message: 'Minimal 1 buku harus dipesan' })
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];
}
