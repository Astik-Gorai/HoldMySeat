import { Module } from '@nestjs/common';
import { ShowsService } from './shows.service';
import { ShowsController } from './shows.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventEntity } from '../events/models/entities/event.entity';
import { ShowEntity } from './models/shows.entity';
import { VenuesEntity } from '../venues/models/venues.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([VenuesEntity,EventEntity, ShowEntity])
  ],
  controllers: [ShowsController],
  providers: [ShowsService],
})
export class ShowsModule {}
