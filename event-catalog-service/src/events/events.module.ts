import { Module } from '@nestjs/common';
import { EventsService } from './events.service';
import { EventsController } from './events.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventEntity } from './models/entities/event.entity';
import { ShowEntity } from '../shows/models/shows.entity';
import { VenuesEntity } from '../venues/models/venues.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([EventEntity,VenuesEntity,ShowEntity]),
  ],
  controllers: [EventsController],
  providers: [EventsService],
})
export class EventsModule {}
