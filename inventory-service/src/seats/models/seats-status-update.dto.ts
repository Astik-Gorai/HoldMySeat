import { ApiProperty } from "@nestjs/swagger";
import { SeatStatusEnum } from "./seats-status.enum";


export class SeatsStatusUpdateDto{
    @ApiProperty({
        required: true
    })
    showId: string

    @ApiProperty({
        required: false
    })
    newStatus: SeatStatusEnum

    @ApiProperty({
        required: true
    })
    bookingRequestId: string

    @ApiProperty({
        required: false
    })
    bookingId: string

    @ApiProperty({
        default: []
    })
    seatIds: []
}