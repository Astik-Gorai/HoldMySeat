import { Module } from '@nestjs/common';
import { SeatBookingService } from './seat-booking.service';
import { SeatBookingController } from './seat-booking.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookingEntity } from './models/bookings.entity';
import {ClientsModule, Transport} from '@nestjs/microservices'

@Module({
  imports: [
    TypeOrmModule.forFeature([BookingEntity]),
    ClientsModule.register([
      {
        name: 'INVENTORY_SERVICE',
        transport: Transport.RMQ,
        options: {
          urls: ['amqp://localhost:5672'],
          queue: 'inventory_queue',
          queueOptions: {
            durable: true,
          },
        },
      },
    ]),
],
  controllers: [SeatBookingController],
  providers: [SeatBookingService],
})
export class SeatBookingModule {}
