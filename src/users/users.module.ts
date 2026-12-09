import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { User } from './entities/user.entity.js';
import { UserRole } from '../roles/entities/user-role.entity.js';
import { Role } from '../roles/entities/role.entity.js';

import { UsersService } from './users.service.js';
import { UserAssignmentController } from './user-assignment.controller.js';
import { UsersController } from './users.controller.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, UserRole, Role]),
  ],
  controllers: [UserAssignmentController, UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}