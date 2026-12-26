import { ApiProperty } from "@nestjs/swagger";

export class RegisterShowDto{

    @ApiProperty({
        
    })
    eventId: string

    @ApiProperty({
        
    })
    venueId: string


    @ApiProperty({
       
    })
    startTime: Date

    @ApiProperty({
        
    })
    endTime:Date

}