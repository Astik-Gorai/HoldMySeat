import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBody } from '@nestjs/swagger';
import { VenuesService } from './venues.service';
import { RegisterVenueDto, VenueSeatsDto } from './models/register-venue.dto';

@Controller('venues')
export class VenuesController {
  constructor(private readonly venuesService: VenuesService) {}


  @Post('register-venue')
  async registerVenue(@Body() venueData: RegisterVenueDto){
    return await this.venuesService.registerVenue(venueData);
  }

  @Delete('/delete-venue/:id')
  async deleteVenue(@Param('id') venue_id: string){
    return await this.venuesService.deleteVenue(venue_id);
  }

  @Get('/get-venue-seats/:id')
  async getVenueSeats(@Param('id') venue_id: string){
    return await this.venuesService.getVenueSeats(venue_id);
  }

  @Get('all-venues')
  async getAllVenues(){
    return await this.venuesService.getAllVenues();
  }

  @Post('add-venue-seats/:id')
  @ApiBody({ type: [VenueSeatsDto] })
  async addSeatsToVenue(@Param('id') venue_id: string, @Body() seatsData: VenueSeatsDto[]){
    return await this.venuesService.addSeatsToVenue(venue_id, seatsData);
  }

  @Patch('update-venue/:id')
  async updateVenue(@Param('id') venue_id: string, @Body() venueData: RegisterVenueDto){
    return await this.venuesService.updateVenue(venue_id, venueData);
  }

  @Patch('update-venue-seat/:id')
  async editSeatVenue(@Param('id') seat_id: string, @Body() seatData: VenueSeatsDto){
    return await this.venuesService.editSeatVenue(seat_id, seatData);
  }
}
