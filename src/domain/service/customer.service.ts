import { Customer } from '../model/customer.model';
import { CreateCustomerCommand } from '../../dto/command/create-customer.command';
import { UpdateCustomerCommand } from '../../dto/command/update-customer.command';

export interface CustomerService {
  createCustomer(command: CreateCustomerCommand): Promise<Customer>;
  updateCustomer(id: string, command: UpdateCustomerCommand): Promise<Customer>;
  getCustomer(id: string): Promise<Customer>;
  getAllCustomers(): Promise<Customer[]>;
  searchCustomers(query: string): Promise<Customer[]>;
  deleteCustomer(id: string): Promise<void>;
}
