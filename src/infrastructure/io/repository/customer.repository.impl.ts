import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, ILike } from 'typeorm';
import { CustomerRepository } from '../../../domain/adapter/repository/customer.repository';
import { Customer } from '../../../domain/model/customer.model';

@Injectable()
export class CustomerRepositoryImpl implements CustomerRepository {
  private repository: Repository<Customer>;

  constructor(private dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(Customer);
  }

  async save(customer: Customer): Promise<Customer> {
    return this.repository.save(customer);
  }

  async findById(id: string): Promise<Customer | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findAll(): Promise<Customer[]> {
    return this.repository.find({ order: { createdAt: 'DESC' } });
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }

  async search(query: string): Promise<Customer[]> {
    return this.repository.find({
      where: [
        { name: ILike(`%${query}%`) },
        { phone: ILike(`%${query}%`) },
        { email: ILike(`%${query}%`) },
      ],
      order: { name: 'ASC' },
      take: 20,
    });
  }
}
