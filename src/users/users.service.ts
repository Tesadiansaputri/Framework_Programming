import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { User } from './entities/user.entity.js';
import { UserRole } from '../roles/entities/user-role.entity.js';
import { Role } from '../roles/entities/role.entity.js';

import { AssignRoleDto } from './dto/assign-role.dto.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,

    @InjectRepository(UserRole)
    private readonly userRoleRepository: Repository<UserRole>,
  ) {}

  async assignRole(
    userId: string,
    assignRoleDto: AssignRoleDto,
  ) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User tidak ditemukan');
    }

    const role = await this.roleRepository.findOne({
      where: { id: assignRoleDto.role },
    });

    if (!role) {
      throw new NotFoundException('Role tidak ditemukan');
    }

    const existing = await this.userRoleRepository.findOne({
      where: {
        userId: user.id,
        roleId: role.id,
      },
    });

    if (existing) {
      throw new ConflictException(
        'Role sudah diberikan kepada user ini',
      );
    }

    const userRole = this.userRoleRepository.create({
      userId: user.id,
      roleId: role.id,
    });

    return this.userRoleRepository.save(userRole);
  }
  async findAll() {
  return this.userRepository.find({
    select: {
      id: true,
      nama: true,
      email: true,
    },
  });
}
}