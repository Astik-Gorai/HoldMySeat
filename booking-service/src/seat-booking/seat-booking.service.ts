import {
  BadRequestException,
  HttpException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { BookingEntity } from './models/bookings.entity';
import { BookingStatusEnum } from './models/constants';
import { CreateBookingDto } from './models/create-booking.dto';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class SeatBookingService {
  constructor(
    @InjectRepository(BookingEntity)
    private readonly bookingRepository: Repository<BookingEntity>,
    @Inject('INVENTORY_SERVICE') private inventoryClient: ClientProxy,
    private readonly dataSource: DataSource,
  ) {}

  async createBooking(userId: string, dto: CreateBookingDto) {
    const payload = {
      userId,
      showId: dto.showId,
      seatIds: dto.seatIds,
    };

    let result;

    try {
      result = await firstValueFrom(
        this.inventoryClient.send('hold.seats', payload),
      );
    } catch (rpcError) {
      console.log('Hiiii i am rpc error');
      console.error('Inventory Service unavailable', rpcError);

      result = {
        success: false,
        reason: 'SERVICE_UNAVAILABLE',
      };
    }

    if (!result.success) {
      throw new BadRequestException(
        result.reason || 'Could not complete reservation',
      );
    }

    const booking = this.bookingRepository.create({
      userId,
      showId: dto.showId,
      seatIds: dto.seatIds,
      status: BookingStatusEnum.CONFIRMED,
    });

    return await this.bookingRepository.save(booking);
  }

  async cancelBooking(bookingId: string) {
    try {
      await this.dataSource.transaction(async (manager) => {
        const txBookingRepo = manager.getRepository(BookingEntity);
        const bookedEnity = await txBookingRepo.findOne({
          where: { id: bookingId },
        });
        if(!bookedEnity){
            throw new NotFoundException('Booking Details Not found');
        }
        // Ask the Inventory Service to update the Seat Status

        const payload = {
          userId: bookedEnity.userId,
          showId: bookedEnity.showId,
          seatIds: bookedEnity.seatIds,
        };
        let result;
       try{
        result = await firstValueFrom(
            this.inventoryClient.send('cancel.seats',payload)
        )

       }catch(rpcError){
        console.error('Inventory Service unavailable', rpcError);

        result = {
          success: false,
          reason: 'SERVICE_UNAVAILABLE',
        };

       }
       if (!result.success) {
        throw new BadRequestException(
          result.reason || 'Could not complete Cancellation request',
        );
      }
      bookedEnity.status = BookingStatusEnum.CANCELLED
      await txBookingRepo.save(bookedEnity)
        return { message: 'Seats have been cancelled succssfully'}
      });
    } catch (err) {
      throw new Error('Error while cancelling the seats ' + err.message);
    }
  }

  async getBookingById(bookingId: string) {
    try {
      const booking = await this.bookingRepository.findOne({
        where: { id: bookingId },
      });
      if (!booking) {
        throw new NotFoundException('Booking not found');
      }
      return booking;
    } catch (err) {
      if (err instanceof HttpException) return err;

      throw new Error(
        'Got Error while fetching booking details: ' + err.message,
      );
    }
  }

  async getUserBookingDetails(userId: string, status: any) {
    try {
      const query = this.bookingRepository
        .createQueryBuilder('bookings')
        .andWhere('bookings.userId  = :userId', { userId: userId });
      if (status) {
        query.andWhere('bookings.status = :status', { status: status });
      }
      return await query.getMany();
    } catch (err) {
      if (err instanceof HttpException) return err;
      throw new Error(
        'Error while fetching the user seat details ' + err.message,
      );
    }
  }
}
