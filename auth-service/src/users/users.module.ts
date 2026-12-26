import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Users } from './models/users.enity';
import { JwtModule } from '@nestjs/jwt';
import { UsersSession } from './models/user-session.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Users,UsersSession]),

],
  controllers: [UsersController],
  providers: [UsersService]
})
export class UsersModule {}
