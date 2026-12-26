import { ApiProperty } from "@nestjs/swagger"
import { IsEmail, IsString } from "class-validator"



export class UserRegisterDto{
    @ApiProperty()
    @IsString()
    firstName: string

    @ApiProperty()
    @IsString()
    lastName: string

    @ApiProperty()
    @IsString()
    password: string

    @IsEmail()
    @ApiProperty()
    email: string
}