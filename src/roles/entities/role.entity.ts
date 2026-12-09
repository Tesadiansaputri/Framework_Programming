import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import * as typeorm from 'typeorm';
import { UserRole } from './user-role.entity.js';
import { RolePermission } from '../../permissions/entities/role-permission.entity.js';

@Entity({ name: 'roles' })
export class Role {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 50, unique: true })
  name: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  description: string | null;

  @Column({ type: 'boolean', default: true, name: 'is_active' })
  isActive: boolean;

  @OneToMany(() => UserRole, (userRole) => userRole.role)
  userRoles: typeorm.Relation<UserRole[]>;

  @OneToMany(
    () => RolePermission,
    (rolePermission) => rolePermission.role,
  )
  rolePermissions: typeorm.Relation<RolePermission[]>;
}