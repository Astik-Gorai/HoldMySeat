import { ApiProperty } from '@nestjs/swagger';
import {
    ArrayNotEmpty,
    IsArray,
    IsUUID,
  } from 'class-validator';
  
  export class CreateBookingDto {
    @ApiProperty()
    @IsUUID()
    showId: string;
  
    @IsArray()
    @ApiProperty()
    @ArrayNotEmpty()
    seatIds: string[];
  }