import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Delete,
  Query,
  Inject,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiParam, ApiSecurity } from '@nestjs/swagger';
import { CustomerService } from '../../domain/service/customer.service';
import { CreateCustomerCommand } from '../../dto/command/create-customer.command';
import { UpdateCustomerCommand } from '../../dto/command/update-customer.command';
import { Customer } from '../../domain/model/customer.model';

@ApiTags('customers')
@ApiSecurity('x-user-id')
@Controller('customers')
export class CustomerController {
  constructor(
    @Inject('CustomerService')
    private readonly customerService: CustomerService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new customer' })
  @ApiResponse({ status: 201, description: 'Customer created successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async create(@Body() command: CreateCustomerCommand): Promise<Customer> {
    return this.customerService.createCustomer(command);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update customer' })
  @ApiParam({ name: 'id', description: 'Customer ID' })
  @ApiResponse({ status: 200, description: 'Customer updated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async update(
    @Param('id') id: string,
    @Body() command: UpdateCustomerCommand,
  ): Promise<Customer> {
    return this.customerService.updateCustomer(id, command);
  }

  @Get()
  @ApiOperation({ summary: 'Get all customers or search by term' })
  @ApiQuery({ name: 'search', required: false, description: 'Search term' })
  @ApiResponse({ status: 200, description: 'List of customers' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async findAll(@Query('search') search?: string): Promise<Customer[]> {
    if (search) {
      return this.customerService.searchCustomers(search);
    }
    return this.customerService.getAllCustomers();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get customer by ID' })
  @ApiParam({ name: 'id', description: 'Customer ID' })
  @ApiResponse({ status: 200, description: 'Customer details' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Customer not found' })
  async findOne(@Param('id') id: string): Promise<Customer> {
    return this.customerService.getCustomer(id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete customer' })
  @ApiParam({ name: 'id', description: 'Customer ID' })
  @ApiResponse({ status: 200, description: 'Customer deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async delete(@Param('id') id: string): Promise<void> {
    return this.customerService.deleteCustomer(id);
  }
}
