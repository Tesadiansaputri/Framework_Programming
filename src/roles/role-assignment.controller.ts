import {
  Controller,
  Post,
  Body,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';

import { RolesService } from './roles.service.js';
import { AssignPermissionDto } from './dto/assign-permission.dto.js';

@Controller('role')
export class RoleAssignmentController {
  constructor(private readonly rolesService: RolesService) {}

  @Post(':id/assign-permission')
  assignPermission(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() assignPermissionDto: AssignPermissionDto,
  ) {
    return this.rolesService.assignPermission(
      id,
      assignPermissionDto,
    );
  }
}