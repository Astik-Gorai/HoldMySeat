import { ApiProperty, ApiPropertyOptional} from "@nestjs/swagger";

export class VenueSeatsDto{

    @ApiProperty()
    seat_label: string

    @ApiProperty()
    seatNumber: number

    @ApiProperty()
    row_number: number

    @ApiProperty()
    x_position: number

    @ApiPropertyOptional()
    isActive: boolean
}

export class RegisterVenueDto{

    @ApiProperty()
    name: string

    @ApiProperty()
    city: string

    @ApiProperty()
    full_address: string

    @ApiProperty({
        maxLength: 6,
        minLength: 6
    })
    pin_code: number

    @ApiProperty()
    capacity: number

    @ApiProperty()
    state: string

    @ApiProperty()
    district: string
    

    @ApiProperty({ type: [VenueSeatsDto] })
    seats: VenueSeatsDto[]

}