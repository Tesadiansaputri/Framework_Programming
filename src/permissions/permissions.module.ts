import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { PermissionsController } from './permissions.controller.js';
import { PermissionsService } from './permissions.service.js';
import { Permission } from './entities/permissions.entity.js';
import { RolePermission } from './entities/role-permission.entity.js';
import { Role } from '../roles/entities/role.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Permission,
      RolePermission,
      Role,
    ]),
  ],
  controllers: [PermissionsController],
  providers: [PermissionsService],
  exports: [PermissionsService],
})
export class PermissionsModule {}