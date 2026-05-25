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
import { PermissionService } from '../../domain/service/permission.service';

@ApiTags('permissions')
@ApiSecurity('x-user-id')
@Controller('permissions')
export class PermissionController {
  constructor(
    @Inject('PermissionService')
    private readonly permissionService: PermissionService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new permission' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', example: 'Create Inventory' },
        resource: { type: 'string', example: 'inventory' },
        action: { type: 'string', example: 'create', enum: ['create', 'read', 'update', 'delete', 'manage'] },
        description: { type: 'string', example: 'Allows creating inventory items' },
      },
      required: ['name', 'resource', 'action'],
    },
  })
  @ApiResponse({ status: 201, description: 'Permission created successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async create(
    @Body()
    body: {
      name: string;
      resource: string;
      action: string;
      description?: string;
    },
  ) {
    return this.permissionService.createPermission(
      body.name,
      body.resource,
      body.action,
      body.description,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Get all permissions' })
  @ApiResponse({ status: 200, description: 'List of permissions' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async findAll() {
    return this.permissionService.getAllPermissions();
  }

  @Get('resource/:resource')
  @ApiOperation({ summary: 'Get permissions by resource' })
  @ApiParam({ name: 'resource', description: 'Resource name' })
  @ApiResponse({ status: 200, description: 'List of permissions for the resource' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async findByResource(@Param('resource') resource: string) {
    return this.permissionService.getPermissionsByResource(resource);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get permission by ID' })
  @ApiParam({ name: 'id', description: 'Permission ID' })
  @ApiResponse({ status: 200, description: 'Permission details' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Permission not found' })
  async findOne(@Param('id') id: string) {
    return this.permissionService.getPermission(id);
  }

  @Get('name/:name')
  @ApiOperation({ summary: 'Get permission by name' })
  @ApiParam({ name: 'name', description: 'Permission name' })
  @ApiResponse({ status: 200, description: 'Permission details' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Permission not found' })
  async findByName(@Param('name') name: string) {
    return this.permissionService.getPermissionByName(name);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update permission' })
  @ApiParam({ name: 'id', description: 'Permission ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', example: 'Create Inventory' },
        description: { type: 'string', example: 'Updated description' },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Permission updated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async update(
    @Param('id') id: string,
    @Body() body: { name?: string; description?: string },
  ) {
    return this.permissionService.updatePermission(id, body.name, body.description);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete permission' })
  @ApiParam({ name: 'id', description: 'Permission ID' })
  @ApiResponse({ status: 200, description: 'Permission deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async remove(@Param('id') id: string) {
    await this.permissionService.deletePermission(id);
    return { message: 'Permission deleted successfully' };
  }
}
