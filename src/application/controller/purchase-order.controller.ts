import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Inject,
} from '@nestjs/common';
import { PurchaseOrderService } from '../../domain/service/purchase-order.service';
import { CreatePurchaseOrderCommand } from '../../dto/command/create-purchase-order.command';
import { UpdatePurchaseStatusCommand } from '../../dto/command/update-purchase-status.command';
import { AddPaymentCommand } from '../../dto/command/add-payment.command';
import { PurchaseOrder } from '../../domain/model/purchase-order.model';

@Controller('purchase-orders')
export class PurchaseOrderController {
  constructor(
    @Inject('PurchaseOrderService')
    private readonly poService: PurchaseOrderService,
  ) {}

  @Post()
  async create(
    @Body() command: CreatePurchaseOrderCommand,
  ): Promise<PurchaseOrder> {
    return this.poService.createPurchaseOrder(command);
  }

  @Get()
  async findAll(): Promise<PurchaseOrder[]> {
    return this.poService.getAllPurchaseOrders();
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<PurchaseOrder> {
    return this.poService.getPurchaseOrder(id);
  }

  @Put(':id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body() command: UpdatePurchaseStatusCommand,
  ): Promise<PurchaseOrder> {
    return this.poService.updateStatus(id, command);
  }

  @Post(':id/payments')
  async addPayment(
    @Param('id') id: string,
    @Body() command: AddPaymentCommand,
  ): Promise<PurchaseOrder> {
    return this.poService.addPayment(id, command.amount);
  }
}
