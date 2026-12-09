import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import * as typeorm from 'typeorm';
import { RolePermission } from './role-permission.entity.js';

@Entity({ name: 'permissions' })
export class Permission {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Aksi yang diizinkan: create, read, update, delete, manage
  @Column({ type: 'varchar', length: 50 })
  action: string;

  // Resource yang diakses: Book, User, Role, Permission
  @Column({ type: 'varchar', length: 100 })
  subject: string;

  // Kondisi tambahan untuk ABAC (CASL), contoh: { "authorId": "$user.id" }
  @Column({ type: 'jsonb', nullable: true })
  conditions: Record<string, any> | null;

  // Menandai aturan penolakan (cannot) jika dibutuhkan
  @Column({ type: 'boolean', default: false })
  inverted: boolean;

  @Column({ type: 'varchar', length: 255, nullable: true })
  description: string | null;

  @OneToMany(
    () => RolePermission,
    (rolePermission) => rolePermission.permission,
  )
  rolePermissions: typeorm.Relation<RolePermission[]>;
}