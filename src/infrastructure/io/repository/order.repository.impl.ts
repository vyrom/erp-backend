import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { Order } from '../../../domain/model/order.model';

@Injectable()
export class OrderRepositoryImpl {
  private readonly typeOrmRepo: Repository<Order>;

  constructor(private readonly dataSource: DataSource) {
    this.typeOrmRepo = this.dataSource.getRepository(Order);
  }

  async save(order: Order): Promise<Order> {
    return this.typeOrmRepo.save(order);
  }

  async findAll(): Promise<Order[]> {
    return this.typeOrmRepo.find({
      relations: ['items', 'items.product', 'customer'],
    });
  }

  async findById(id: string): Promise<Order | null> {
    return this.typeOrmRepo.findOne({
      where: { id },
      relations: ['items', 'items.product', 'customer'],
    });
  }

  async getSalesReport(startDate: Date, endDate: Date): Promise<any[]> {
    return this.typeOrmRepo
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.items', 'item')
      .leftJoinAndSelect('item.product', 'product')
      .where('order.createdAt BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      })
      .andWhere('order.status = :status', { status: 'completed' })
      .getMany();
  }
}
