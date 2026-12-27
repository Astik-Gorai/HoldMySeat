import { HttpException, Injectable, NotFoundException } from '@nestjs/common';
import { RegisterShowDto } from './models/register-show.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { ShowEntity } from './models/shows.entity';
import { DataSource, Repository } from 'typeorm';
import { EventEntity } from '../events/models/entities/event.entity';
import { VenuesEntity } from '../venues/models/venues.entity';
import { ShowsFilterDto } from './models/show-filter.dto';
import { VenueSeatsEntity } from '../venues/models/venue_seats.entity';

@Injectable()
export class ShowsService {
  constructor(
    @InjectRepository(ShowEntity)
    private readonly showRepository: Repository<ShowEntity>,
    @InjectRepository(EventEntity)
    private readonly eventRepository: Repository<EventEntity>,
    @InjectRepository(VenuesEntity)
    private readonly venueRepository: Repository<VenuesEntity>,
    @InjectRepository(VenueSeatsEntity)
    private readonly venueSeatsRepository: Repository<VenueSeatsEntity>,
    private readonly dataSource: DataSource,
  ) {}
  async registerShow(showData: RegisterShowDto) {
    try {
      const event = await this.eventRepository.findOne({
        where: {
          id: showData.eventId,
        },
      });

      if (!event) {
        throw new NotFoundException('Event not found');
      }

      const venue = await this.venueRepository.findOne({
        where: {
          id: showData.venueId,
        },
      });

      if (!venue) {
        throw new NotFoundException('Venue not found');
      }

      const show = this.showRepository.create({
        event,
        venue,
        startTime: showData.startTime,
        endTime: showData.endTime,
      });

      await this.showRepository.save(show);
    } catch (err) {
      // this.handleErr(err, 'Error while registering the show')
      if (err instanceof HttpException) return err;
      throw new Error('Error while registering the show' + ' ' + err.message);
    }
  }

  async updateShow(id: string, showData: RegisterShowDto) {
    try {
      const show = await this.showRepository.findOne({
        where: {
          id: id,
        },
      });
      if (!show) {
        throw new NotFoundException('Show not found');
      }
      Object.assign(show, showData);
      await this.showRepository.save(show);
      return { message: 'Show has been updated successfully' };
    } catch (err) {
      if (err instanceof HttpException) return err;
      throw new Error('Error while updating the show' + ' ' + err.message);
    }
  }

  async getShowsForEvent(filterData: ShowsFilterDto) {
    try {
      const showsWithFullDetails = await this.showRepository
        .createQueryBuilder('shows')
        .leftJoinAndSelect('shows.event', 'event')
        .leftJoinAndSelect('shows.venue', 'venue')
        .where(filterData.status ? 'shows.status = :status' : '1=1', {
          status: filterData.status,
        })
        .andWhere(filterData.city ? 'venue.city = :city' : '1=1', {
          city: filterData.city,
        })
        .andWhere(
          filterData.event_type ? 'event.event_type = :event_type' : '1=1',
          { event_type: filterData.event_type },
        )
        .andWhere(filterData.event_id ? 'event.id = :event_id' : '1=1', {
          event_id: filterData.event_id,
        })
        .getMany();
      return showsWithFullDetails;
    } catch (err) {
      if (err instanceof HttpException) return err;
      throw new Error(
        'Error while fetching shows for the event' + ' ' + err.message,
      );
    }
  }

  async getExpectedShowSeats(showId: string) {
    try {
      const show = await this.showRepository.findOne({
        where: { id: showId },
        relations: { venue: true },
      });
      console.log('Show details:', show);
      if (!show) {
        throw new NotFoundException('Show not found');
      }
      const venueSeats = await this.venueSeatsRepository.find({
        where: { venue: { id: show.venue.id }, isActive: true },
        // relations: { venue: true },
      });
      return venueSeats;
    } catch (err) {
      if (err instanceof HttpException) return err;
      throw new Error(
        'Error while fetching expected show seats' + ' ' + err.message,
      );
    }
  }

  private handleErr(err, custom_msg) {
    if (err instanceof HttpException) return err;
    throw new Error(custom_msg + ' ' + err.message);
  }
}
