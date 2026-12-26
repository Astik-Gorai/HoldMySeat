import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { SeatBookingService } from './seat-booking.service';
import { BookingStatusEnum } from './models/constants';
import { CreateBookingDto } from './models/create-booking.dto';

@Controller('seats')
export class SeatBookingController {
  constructor(private readonly seatBookingService: SeatBookingService) {
  }

  @Post('booking')
  async createBooking(
    @Body() dto: CreateBookingDto,
  ) {
    // This will come from Jwt
    const userId =
      '11111111-1111-1111-1111-111111111111';

    return this.seatBookingService.createBooking(
      userId,
      dto,
    );
  }



  @Post('cancel-booking')
  async cancelBooking(@Body() payload: {booking_id: string}){
    const userId =
      '11111111-1111-1111-1111-111111111111';
    return await this.seatBookingService.cancelBooking(payload.booking_id);
  }


  @Get('get-booking/:bookingId')
  async getBooking(@Param('bookingId') bookingId: string){
    return await this.seatBookingService.getBookingById(bookingId);
  }

  @Get('user/:userId')
  async getUserBookingDetails(@Param('userId') userId: string, @Query() bookingStatus?: BookingStatusEnum){
    let status = null;
    if(bookingStatus)
      status = bookingStatus
    return await this.seatBookingService.getUserBookingDetails(userId,status);
  }
 
}