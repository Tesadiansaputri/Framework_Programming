import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Unique,
} from 'typeorm';
import * as typeorm from 'typeorm';
import { Role } from '../../roles/entities/role.entity.js';
import { Permission } from './permissions.entity.js';

@Entity({ name: 'role_permissions' })
@Unique(['roleId', 'permissionId'])
export class RolePermission {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'role_id' })
  roleId: string;

  @Column({ type: 'uuid', name: 'permission_id' })
  permissionId: string;

  @ManyToOne(() => Role, (role) => role.rolePermissions, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'role_id' })
  role: typeorm.Relation<Role>;

  @ManyToOne(
    () => Permission,
    (permission: Permission) => permission.rolePermissions,
    { onDelete: 'RESTRICT' },
  )
  @JoinColumn({ name: 'permission_id' })
  permission: typeorm.Relation<Permission>;
}