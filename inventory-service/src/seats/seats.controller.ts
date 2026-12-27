import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { SeatsService } from './seats.service';
import { SeatInitDto } from './models/seats.init.dto';
import { SeatsStatusUpdateDto } from './models/seats-status-update.dto';
import {MessagePattern} from '@nestjs/microservices';

@Controller()
export class SeatsController {
  constructor(private readonly seatsService: SeatsService) {

  }

  @Post('init-seats')
  async initializeSeats(@Body() seatInitPayload:SeatInitDto){
    return await this.seatsService.initializeSeats(seatInitPayload)
  }

  // Get Seat HeatMap
  @Get('show/:showId/seats')
  async getShowHeatMap(@Param('showId') showId: string){
    return await this.seatsService.getShowHeatMap(showId);
  }

  // @MessagePattern('hold.seats')
  @Post('hold-seats')
  async holdSeatStatus(@Body() seatHoldPayload : SeatsStatusUpdateDto){
    console.log("Inide the hold SeatStatus: ", seatHoldPayload)
    return await this.seatsService.holdSeatStatus(seatHoldPayload)
  }

  @Post('confirm-seats')
  async confirmSeatStatus(@Body() seatConfirmPayload : SeatsStatusUpdateDto){
    console.log("Inide the confirm SeatStatus: ", seatConfirmPayload)
    return await this.seatsService.confirmSeatStatus(seatConfirmPayload)
  }

  // @MessagePattern('cancel.seats')
  @Post('cancel-seats')
  async cancelSeatStatus(@Body() seatCancelPayload: SeatsStatusUpdateDto){
    const userId = '11111111-1111-1111-1111-111111111111';
    return await this.seatsService.cancelSeatStatus(seatCancelPayload)
  }

  // @MessagePattern('hold.seats')
  // async holdSeats(@Body() seatHoldPayload : SeatsStatusUpdateDto){
  //   return await this.seatsService.editStatusSeat(seatHoldPayload)
  // }

  
}