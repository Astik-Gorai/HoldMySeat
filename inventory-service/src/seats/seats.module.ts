import { Module } from '@nestjs/common';
import { SeatsService } from './seats.service';
import { SeatsController } from './seats.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import {  ShowVenueSeatsEntity } from './models/show-seats.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([ShowVenueSeatsEntity])
  ],
  controllers: [SeatsController],
  providers: [SeatsService],
})
export class SeatsModule {}