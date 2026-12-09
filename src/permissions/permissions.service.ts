import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm';

import { Permission } from './entities/permissions.entity.js';
import { RolePermission } from './entities/role-permission.entity.js';
import { CreatePermissionDto } from './dto/create-permission.dto.js';
import { UpdatePermissionDto } from './dto/update-permission.dto.js';

@Injectable()
export class PermissionsService {
  constructor(
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,

    @InjectRepository(RolePermission)
    private readonly rolePermissionRepository: Repository<RolePermission>,
  ) {}

  async create(createPermissionDto: CreatePermissionDto) {
    const permission = this.permissionRepository.create(
      createPermissionDto,
    );

    return this.permissionRepository.save(permission);
  }

  async findAll() {
    return this.permissionRepository.find({
      relations: {
        rolePermissions: {
          role: true,
        },
      },
    });
  }

  async findOne(id: string) {
    const permission = await this.permissionRepository.findOne({
      where: { id },
      relations: {
        rolePermissions: {
          role: true,
        },
      },
    });

    if (!permission) {
      throw new NotFoundException('Permission tidak ditemukan');
    }

    return permission;
  }

  async update(
    id: string,
    updatePermissionDto: UpdatePermissionDto,
  ) {
    const permission = await this.findOne(id);

    Object.assign(permission, updatePermissionDto);

    return this.permissionRepository.save(permission);
  }

  async remove(id: string) {
    const permission = await this.findOne(id);

    const assignedRoles = await this.rolePermissionRepository.count({
      where: { permissionId: id },
    });

    if (assignedRoles > 0) {
      throw new ConflictException(
        'Permission tidak dapat dihapus karena masih digunakan oleh role',
      );
    }

    await this.permissionRepository.remove(permission);

    return {
      message: 'Permission berhasil dihapus',
    };
  }
}