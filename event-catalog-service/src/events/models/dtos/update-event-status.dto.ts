import { ApiProperty } from "@nestjs/swagger";



export class UpdateEventStatusDto {
    @ApiProperty()
    status: string

    @ApiProperty()
    event_id: string
}