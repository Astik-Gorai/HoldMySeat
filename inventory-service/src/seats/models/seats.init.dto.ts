import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";


// export class SeatEntityDto{
//     @ApiProperty({
//         required: true
//     })
//     venue_seat_id: string

//     @ApiProperty({
//         required: false
//     })
//     hold_until: Date
// }

export class SeatInitDto{
    @ApiProperty({
        required: true
    })
    show_id: string

    @ApiPropertyOptional({
        required: false,
        default: 250
    })
    price: number
   

}