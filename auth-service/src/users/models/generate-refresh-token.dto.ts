import { ApiProperty } from "@nestjs/swagger";
import { IsString } from "class-validator";


export class GenerateRefreshTokenDto {
    @ApiProperty()
    @IsString()
    refresh_token: string
}