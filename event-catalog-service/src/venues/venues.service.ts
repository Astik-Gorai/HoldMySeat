import { HttpException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { VenuesEntity } from './models/venues.entity';
import { DataSource, Repository } from 'typeorm';
import { RegisterVenueDto, VenueSeatsDto } from './models/register-venue.dto';
import { VenueSeatsEntity } from './models/venue_seats.entity';

@Injectable()
export class VenuesService {
  constructor(
    @InjectRepository(VenuesEntity)
    private readonly venueRepo: Repository<VenuesEntity>,
    @InjectRepository(VenueSeatsEntity)
    private readonly venueSeatsRepo: Repository<VenueSeatsEntity>,
    private readonly dataSource: DataSource,
  ) {}

  async registerVenue(venueData: RegisterVenueDto) {
    try {
      await this.dataSource.transaction(async (manager) => {
        const txVenueRepo = manager.getRepository(VenuesEntity);
        const txVenueSeatsRepo = manager.getRepository(VenueSeatsEntity);

        const newVenue = txVenueRepo.create({
          name: venueData.name,
          city: venueData.city,
          full_address: venueData.full_address,
          capacity: venueData.capacity,
          pinCode: venueData.pin_code,
          district: venueData.district,
          state: venueData.state,
        });
        await txVenueRepo.save(newVenue);
        if (venueData.seats) {
          const newSeats = venueData.seats.map((seat) => {
            return txVenueSeatsRepo.create({
              seatLabel: seat.seat_label,
              xPosition: seat.x_position,
              row_number: seat.row_number,
              venue: newVenue,
            });
          });
          await txVenueSeatsRepo.save(newSeats);
        }
      });

      return { message: `${venueData.name} has been registered successfuly` };
    } catch (err) {

      if (err instanceof HttpException) {
        return err;
      }
      throw new Error('Error while registering an Venue ' + err.message);
    }
  }

  async updateVenue(venue_id: string, venueData: RegisterVenueDto) {
    try {
      const venue = await this.venueRepo.findOne({
        where: { id: venue_id },
      });
      if (!venue) {
        throw new NotFoundException('Venue not found');
      }

      Object.assign(venue, venueData);
      await this.venueRepo.save(venue);

      return { message: 'Venue has been updated successfully' };
    } catch (err) {
      if (err instanceof HttpException) {
        return err;
      }
      throw new Error('Error while updating the venue ' + err.message);
    }
  }

  async deleteVenue(venue_id: string) {
    try {
      const venue = await this.venueRepo.findOne({
        where: { id: venue_id },
      });
      if (!venue) {
        throw new NotFoundException('Venue not found');
      }

      await this.venueRepo.delete(venue_id);

      return {
        message: 'Venue has been deleted successfully',
      };
    } catch (err) {
      if (err instanceof HttpException) return err;
      throw new Error(`getting error while deleting the venue: ${err.message}`);
    }
  }

  async getAllVenues() {
    try {
      const allVenues = await this.venueRepo.find();
      return allVenues;
    } catch (err) {
      throw new Error(`Error while fetching all venues: ${err.message}`);
    }
  }

  async getVenueSeats(venue_id: string): Promise<VenueSeatsEntity[]> {
    try {
      const venueSeats = await this.venueSeatsRepo.find({
        where: {
          venue: {
            id: venue_id,
          },
        },
      });
      return venueSeats;
    } catch (err) {
      throw new Error(`Error while fetching venue seats: ${err.message}`);
    }
  }

  // Methods For Seats
  async addSeatsToVenue(venue_id: string, seatsData: VenueSeatsDto[]) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {

      const venue = await queryRunner.manager.findOne(VenuesEntity,{
        where: { id: venue_id },
      });
      if (!venue) {
        throw new NotFoundException('Venue not found');
      }
      for (const seatData of seatsData) {
        const newSeat = queryRunner.manager.create(VenueSeatsEntity, {
          seatLabel: seatData.seat_label,
          xPosition: seatData.x_position,
          row_number: seatData.row_number,
          isActive: seatData.isActive ?? true,
          seatNumber: seatData.seatNumber,
          venue: venue,
        });
        await queryRunner.manager.save(newSeat);
      }
      return { message: 'Seats have been added successfully' };
    } catch (err) {
        await queryRunner.rollbackTransaction();
      if (err instanceof HttpException) return err;
      throw new Error(`Error while adding seats to venue: ${err.message}`);
    }finally{
        await queryRunner.release();
    }
  }

  async editSeatVenue(seat_id: string, seatData: VenueSeatsDto) {
    try {
      const seat = await this.venueSeatsRepo.findOne({
        where: { id: seat_id },
      });
      if (!seat) {
        throw new NotFoundException('Seat not found');
      }
      Object.assign(seat, seatData);
      return await this.venueSeatsRepo.save(seat);
    } catch (err) {
      if (err instanceof HttpException) return err;
      throw new Error(`Error while editing seat: ${err.message}`);
    }
    }
}
