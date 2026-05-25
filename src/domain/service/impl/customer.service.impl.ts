import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { CustomerService } from '../customer.service';
import { CustomerRepository } from '../../adapter/repository/customer.repository';
import { CreateCustomerCommand } from '../../../dto/command/create-customer.command';
import { UpdateCustomerCommand } from '../../../dto/command/update-customer.command';
import { Customer } from '../../model/customer.model';

@Injectable()
export class CustomerServiceImpl implements CustomerService {
  constructor(
    @Inject('CustomerRepository')
    private readonly customerRepository: CustomerRepository,
  ) {}

  async createCustomer(command: CreateCustomerCommand): Promise<Customer> {
    const customer = new Customer();
    customer.name = command.name;
    customer.phone = command.phone;
    customer.email = command.email;
    customer.address = command.address;
    return this.customerRepository.save(customer);
  }

  async updateCustomer(
    id: string,
    command: UpdateCustomerCommand,
  ): Promise<Customer> {
    const customer = await this.getCustomer(id);
    if (command.name) customer.name = command.name;
    if (command.phone) customer.phone = command.phone;
    if (command.email) customer.email = command.email;
    if (command.address) customer.address = command.address;
    return this.customerRepository.save(customer);
  }

  async getCustomer(id: string): Promise<Customer> {
    const customer = await this.customerRepository.findById(id);
    if (!customer) {
      throw new NotFoundException(`Customer with ID ${id} not found`);
    }
    return customer;
  }

  async getAllCustomers(): Promise<Customer[]> {
    return this.customerRepository.findAll();
  }

  async searchCustomers(query: string): Promise<Customer[]> {
    return this.customerRepository.search(query);
  }

  async deleteCustomer(id: string): Promise<void> {
    await this.customerRepository.delete(id);
  }
}
