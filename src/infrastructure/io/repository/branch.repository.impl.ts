import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BranchRepository } from '../../../domain/adapter/repository/branch.repository';
import { Branch } from '../../../domain/model/branch.model';

@Injectable()
export class BranchRepositoryImpl implements BranchRepository {
  constructor(
    @InjectRepository(Branch)
    private readonly repository: Repository<Branch>,
  ) {}

  async save(branch: Branch): Promise<Branch> {
    return this.repository.save(branch);
  }

  async findByName(name: string): Promise<Branch | null> {
    return this.repository.findOne({ where: { name } });
  }

  async findAll(): Promise<Branch[]> {
    return this.repository.find();
  }

  async findById(id: string): Promise<Branch | null> {
    return this.repository.findOne({ where: { id } });
  }
}
