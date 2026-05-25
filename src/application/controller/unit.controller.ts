import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Inject,
} from '@nestjs/common';
import { UnitService } from '../../domain/service/unit.service';

@Controller('units')
export class UnitController {
  constructor(
    @Inject('UnitService')
    private readonly unitService: UnitService,
  ) {}

  @Post()
  async create(@Body() body: { name: string; description?: string }) {
    return this.unitService.createUnit(body.name, body.description);
  }

  @Get()
  async findAll() {
    return this.unitService.getAllUnits();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.unitService.getUnit(id);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() body: { name: string; description?: string },
  ) {
    return this.unitService.updateUnit(id, body.name, body.description);
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    return this.unitService.deleteUnit(id);
  }
}
