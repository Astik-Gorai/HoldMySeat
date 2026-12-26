import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { EventType } from "../../events/models/constants";


export class ShowsFilterDto{
    @ApiPropertyOptional({
        required: false
    })
    status: string

    @ApiPropertyOptional({
        required: false
    })
    city: string

    @ApiPropertyOptional({
        required: false
    })
    event_type: EventType

    @ApiPropertyOptional({
        required: false
    })
    event_id: string
}