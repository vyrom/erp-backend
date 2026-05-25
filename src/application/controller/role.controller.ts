import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Inject,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody, ApiParam, ApiSecurity } from '@nestjs/swagger';
import { RoleService } from '../../domain/service/role.service';

@ApiTags('roles')
@ApiSecurity('x-user-id')
@Controller('roles')
export class RoleController {
  constructor(
    @Inject('RoleService')
    private readonly roleService: RoleService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new role' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', example: 'Manager' },
        description: { type: 'string', example: 'Manager role with limited access' },
        isSuperUser: { type: 'boolean', example: false },
      },
      required: ['name'],
    },
  })
  @ApiResponse({ status: 201, description: 'Role created successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async create(
    @Body()
    body: {
      name: string;
      description?: string;
      isSuperUser?: boolean;
    },
  ) {
    return this.roleService.createRole(
      body.name,
      body.description,
      body.isSuperUser,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Get all roles' })
  @ApiResponse({ status: 200, description: 'List of roles' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async findAll() {
    return this.roleService.getAllRoles();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get role by ID' })
  @ApiParam({ name: 'id', description: 'Role ID' })
  @ApiResponse({ status: 200, description: 'Role details' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Role not found' })
  async findOne(@Param('id') id: string) {
    return this.roleService.getRole(id);
  }

  @Get(':id/permissions')
  @ApiOperation({ summary: 'Get role with permissions' })
  @ApiParam({ name: 'id', description: 'Role ID' })
  @ApiResponse({ status: 200, description: 'Role with permissions' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async findOneWithPermissions(@Param('id') id: string) {
    return this.roleService.getRoleWithPermissions(id);
  }

  @Get('name/:name')
  @ApiOperation({ summary: 'Get role by name' })
  @ApiParam({ name: 'name', description: 'Role name' })
  @ApiResponse({ status: 200, description: 'Role details' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Role not found' })
  async findByName(@Param('name') name: string) {
    return this.roleService.getRoleByName(name);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update role' })
  @ApiParam({ name: 'id', description: 'Role ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', example: 'Manager' },
        description: { type: 'string', example: 'Updated description' },
        isSuperUser: { type: 'boolean', example: false },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Role updated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async update(
    @Param('id') id: string,
    @Body()
    body: {
      name?: string;
      description?: string;
      isSuperUser?: boolean;
    },
  ) {
    return this.roleService.updateRole(
      id,
      body.name,
      body.description,
      body.isSuperUser,
    );
  }

  @Post(':id/permissions')
  @ApiOperation({ summary: 'Assign permissions to role' })
  @ApiParam({ name: 'id', description: 'Role ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        permissionIds: { type: 'array', items: { type: 'string' }, example: ['permission-id-1', 'permission-id-2'] },
      },
      required: ['permissionIds'],
    },
  })
  @ApiResponse({ status: 200, description: 'Permissions assigned successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async assignPermissions(
    @Param('id') id: string,
    @Body() body: { permissionIds: string[] },
  ) {
    return this.roleService.assignPermissions(id, body.permissionIds);
  }

  @Delete(':id/permissions')
  @ApiOperation({ summary: 'Remove permissions from role' })
  @ApiParam({ name: 'id', description: 'Role ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        permissionIds: { type: 'array', items: { type: 'string' }, example: ['permission-id-1'] },
      },
      required: ['permissionIds'],
    },
  })
  @ApiResponse({ status: 200, description: 'Permissions removed successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async removePermissions(
    @Param('id') id: string,
    @Body() body: { permissionIds: string[] },
  ) {
    return this.roleService.removePermissions(id, body.permissionIds);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete role' })
  @ApiParam({ name: 'id', description: 'Role ID' })
  @ApiResponse({ status: 200, description: 'Role deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async remove(@Param('id') id: string) {
    await this.roleService.deleteRole(id);
    return { message: 'Role deleted successfully' };
  }
}
