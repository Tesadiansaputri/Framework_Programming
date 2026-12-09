import {
  IsBoolean,
  IsIn,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreatePermissionDto {
  @IsString()
  @IsIn(['create', 'read', 'update', 'delete', 'manage'])
  action: string;

  @IsString()
  @MaxLength(100)
  subject: string;

  @IsOptional()
  @IsObject()
  conditions?: Record<string, any>;

  @IsOptional()
  @IsBoolean()
  inverted?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  description?: string;
}