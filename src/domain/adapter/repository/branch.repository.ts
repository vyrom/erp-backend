import { Branch } from '../../model/branch.model';

export interface BranchRepository {
  save(branch: Branch): Promise<Branch>;
  findByName(name: string): Promise<Branch | null>;
  findAll(): Promise<Branch[]>;
  findById(id: string): Promise<Branch | null>;
}
