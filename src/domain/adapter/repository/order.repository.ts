import { Order } from '../../model/order.model';

export abstract class OrderRepository {
  abstract save(order: Order): Promise<Order>;
  abstract findAll(): Promise<Order[]>;
  abstract findById(id: string): Promise<Order | null>;
  abstract getSalesReport(startDate: Date, endDate: Date): Promise<any[]>;
}
