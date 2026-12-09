import {
  Controller,
  Post,
  Body,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';

import { UsersService } from './users.service.js';
import { AssignRoleDto } from './dto/assign-role.dto.js';

@Controller('user')
export class UserAssignmentController {
  constructor(private readonly usersService: UsersService) {}

  @Post(':id/assign-role')
  assignRole(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() assignRoleDto: AssignRoleDto,
  ) {
    return this.usersService.assignRole(id, assignRoleDto);
  }
}