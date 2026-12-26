import { ApiProperty } from "@nestjs/swagger";
import { EventType } from "../constants";


export class RegisterEventDto{
    @ApiProperty()
    event_name: string

    @ApiProperty()
    event_type: EventType

    @ApiProperty()
    description: string

    // For MVP2
    // @ApiProperty()
    // organizer_id:string

    @ApiProperty()
    banner_url: string
    
    @ApiProperty()
    start_time: Date

    @ApiProperty()
    end_time: Date
}
