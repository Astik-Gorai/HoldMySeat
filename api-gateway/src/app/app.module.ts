import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { APP_GUARD } from '@nestjs/core';
import { AuthGuard } from '../auth/auth.guard';
import { MessagingModule } from '../messaging/messaging.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'mysql',
      url: process.env.DB_CONNECTION_STRING,
      autoLoadEntities: true,
      synchronize: true,
    }),
    
    JwtModule.register({
      secret: process.env.JWT_SECRET,
      global: true,
      signOptions: { expiresIn: '300s' },
    }),
    MessagingModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
     {
            provide: APP_GUARD,
            useClass: AuthGuard,
        },

  ],
  
})
export class AppModule {}
