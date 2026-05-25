import { Customer } from '../../model/customer.model';

export interface CustomerRepository {
  save(customer: Customer): Promise<Customer>;
  findById(id: string): Promise<Customer | null>;
  findAll(): Promise<Customer[]>;
  delete(id: string): Promise<void>;
  search(query: string): Promise<Customer[]>;
}
