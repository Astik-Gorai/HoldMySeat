import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ShowsService } from './shows.service';
import { RegisterShowDto } from './models/register-show.dto';
import { ShowsFilterDto } from './models/show-filter.dto';

@Controller('shows')
export class ShowsController {
  constructor(private readonly showsService: ShowsService) {}

  @Post('register')
  async registerShow(@Body() showData: RegisterShowDto){
    return await this.showsService.registerShow(showData);
  }

  @Patch('update/:id')
  async updateShow(@Body() showData: RegisterShowDto, @Param('id') id: string){
    return await this.showsService.updateShow(id, showData);
  }

  @Get('all')
  async getShowsForEvent(@Query() filterData: ShowsFilterDto){
    return await this.showsService.getShowsForEvent(filterData);
  }

  @Get('expected-seats/:showId')
  async getExpectedShowSeats(@Param('showId') showId: string){
    return await this.showsService.getExpectedShowSeats(showId);
  }
  
}
