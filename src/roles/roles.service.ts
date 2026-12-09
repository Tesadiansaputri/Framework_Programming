import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm';

import { Role } from './entities/role.entity.js';
import { UserRole } from './entities/user-role.entity.js';
import { CreateRoleDto } from './dto/create-role.dto.js';
import { UpdateRoleDto } from './dto/update-role.dto.js';
import { Permission } from '../permissions/entities/permissions.entity.js';
import { RolePermission } from '../permissions/entities/role-permission.entity.js';
import { AssignPermissionDto } from './dto/assign-permission.dto.js';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,

    @InjectRepository(UserRole)
    private readonly userRoleRepository: Repository<UserRole>,
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,

    @InjectRepository(RolePermission)
    private readonly rolePermissionRepository: Repository<RolePermission>,
  ) {}

  async create(createRoleDto: CreateRoleDto) {
    const existingRole = await this.roleRepository.findOne({
      where: { name: createRoleDto.name },
    });

    if (existingRole) {
      throw new ConflictException('Nama role sudah digunakan');
    }

    const role = this.roleRepository.create(createRoleDto);
    return this.roleRepository.save(role);
  }

  async findAll() {
    return this.roleRepository.find({
      relations: {
        rolePermissions: {
          permission: true,
        },
      },
    });
  }

  async findOne(id: string) {
    const role = await this.roleRepository.findOne({
      where: { id },
      relations: {
        rolePermissions: {
          permission: true,
        },
      },
    });

    if (!role) {
      throw new NotFoundException('Role tidak ditemukan');
    }

    return role;
  }

  async update(id: string, updateRoleDto: UpdateRoleDto) {
    const role = await this.findOne(id);

    if (updateRoleDto.name) {
      const existingRole = await this.roleRepository.findOne({
        where: {
          name: updateRoleDto.name,
          id: Not(id),
        },
      });

      if (existingRole) {
        throw new ConflictException('Nama role sudah digunakan');
      }
    }

    Object.assign(role, updateRoleDto);

    return this.roleRepository.save(role);
  }

  async remove(id: string) {
    const role = await this.findOne(id);

    const assignedUsers = await this.userRoleRepository.count({
      where: { roleId: id },
    });

    if (assignedUsers > 0) {
      throw new ConflictException(
        'Role tidak dapat dihapus karena masih digunakan oleh user',
      );
    }

    await this.roleRepository.remove(role);

    return {
      message: 'Role berhasil dihapus',
    };
  }
  async assignPermission(
  roleId: string,
  assignPermissionDto: AssignPermissionDto,
) {
  const role = await this.roleRepository.findOne({
    where: { id: roleId },
  });

  if (!role) {
    throw new NotFoundException('Role tidak ditemukan');
  }

  const permission = await this.permissionRepository.findOne({
    where: { id: assignPermissionDto.permission },
  });

  if (!permission) {
    throw new NotFoundException('Permission tidak ditemukan');
  }

  const existing = await this.rolePermissionRepository.findOne({
    where: {
      roleId,
      permissionId: permission.id,
    },
  });

  if (existing) {
    throw new ConflictException(
      'Permission sudah diberikan kepada role ini',
    );
  }

  const rolePermission = this.rolePermissionRepository.create({
    roleId: role.id,
    permissionId: permission.id,
  });

  return this.rolePermissionRepository.save(rolePermission);
}
}