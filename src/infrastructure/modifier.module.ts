import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Modifier } from '../domain/model/modifier.model';
import { ModifierRepositoryImpl } from './io/repository/modifier.repository.impl';
import { DatabaseModule } from './database.module';

@Module({
  imports: [DatabaseModule, TypeOrmModule.forFeature([Modifier])],
  providers: [
    {
      provide: 'ModifierRepository',
      useClass: ModifierRepositoryImpl,
    },
  ],
  exports: ['ModifierRepository'],
})
export class ModifierModule {}
