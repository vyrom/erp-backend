import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Inject,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiParam, ApiBody, ApiSecurity } from '@nestjs/swagger';
import { OrderService } from '../../domain/service/order.service';
import { CreateOrderCommand } from '../../dto/command/create-order.command';

@ApiTags('orders')
@ApiSecurity('x-user-id')
@Controller('orders')
export class OrderController {
  constructor(
    @Inject('OrderService')
    private readonly orderService: OrderService,
  ) {}

  @Get('report')
  @ApiOperation({ summary: 'Get sales report' })
  @ApiQuery({ name: 'period', enum: ['daily', 'weekly', 'monthly', 'yearly'], required: false, description: 'Report period' })
  @ApiResponse({ status: 200, description: 'Sales report data' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getReport(
    @Query('period')
    period: 'daily' | 'weekly' | 'monthly' | 'yearly' = 'daily',
  ) {
    return this.orderService.getSalesReport(period);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new order' })
  @ApiResponse({ status: 201, description: 'Order created successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async create(@Body() command: CreateOrderCommand) {
    return this.orderService.createOrder(command);
  }

  @Get()
  @ApiOperation({ summary: 'Get all orders' })
  @ApiResponse({ status: 200, description: 'List of orders' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async findAll() {
    return this.orderService.getAllOrders();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get order by ID' })
  @ApiParam({ name: 'id', description: 'Order ID' })
  @ApiResponse({ status: 200, description: 'Order details' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Order not found' })
  async findOne(@Param('id') id: string) {
    return this.orderService.getOrder(id);
  }

  @Post(':id/payment')
  @ApiOperation({ summary: 'Add payment to order' })
  @ApiParam({ name: 'id', description: 'Order ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        amount: { type: 'number', example: 100.00 },
        method: { type: 'string', example: 'cash' },
      },
      required: ['amount', 'method'],
    },
  })
  @ApiResponse({ status: 200, description: 'Payment added successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async addPayment(
    @Param('id') id: string,
    @Body('amount') amount: number,
    @Body('method') method: string,
  ) {
    return this.orderService.addPayment(id, amount, method);
  }

  @Post(':id/return')
  @ApiOperation({ summary: 'Return order' })
  @ApiParam({ name: 'id', description: 'Order ID' })
  @ApiResponse({ status: 200, description: 'Order returned successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async returnOrder(@Param('id') id: string) {
    return this.orderService.returnOrder(id);
  }
}
