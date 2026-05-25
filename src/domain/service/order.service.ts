import { CreateOrderCommand } from '../../dto/command/create-order.command';
import { Order } from '../model/order.model';

export interface OrderService {
  createOrder(command: CreateOrderCommand): Promise<Order>;
  getAllOrders(): Promise<Order[]>;
  getOrder(id: string): Promise<Order>;
  addPayment(id: string, amount: number, method: string): Promise<Order>;
  returnOrder(id: string): Promise<Order>;
  getSalesReport(
    period: 'daily' | 'weekly' | 'monthly' | 'yearly',
  ): Promise<any>;
}
