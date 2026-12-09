import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { RolesController } from './roles.controller.js';
import { RolesService } from './roles.service.js';
import { Role } from './entities/role.entity.js';
import { UserRole } from './entities/user-role.entity.js';
import { User } from '../users/entities/user.entity.js';
import { RolePermission } from '../permissions/entities/role-permission.entity.js';
import { Permission } from '../permissions/entities/permissions.entity.js';
import { RoleAssignmentController } from './role-assignment.controller.js';
@Module({
  imports: [
    TypeOrmModule.forFeature([
      Role,
      UserRole,
      User,
      RolePermission,
      Permission,

    ]),
  ],
  controllers: [RolesController, RoleAssignmentController],
  providers: [RolesService],
  exports: [RolesService],
})
export class RolesModule {}