import { IsUUID } from 'class-validator';

export class AssignRoleDto {
  @IsUUID()
  role: string;
}