import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ConfigModule, ConfigService } from '@nestjs/config';

import {
    AUTH_SERVICE,
    EVENT_SERVICE,
    INVENTORY_SERVICE,
    BOOKING_SERVICE,
} from './messaging.tokens';

@Module({
    imports: [
        ClientsModule.registerAsync([
            {
                name: AUTH_SERVICE,
                imports: [ConfigModule],
                inject: [ConfigService],
                useFactory: (config: ConfigService) => ({
                    transport: Transport.RMQ,
                    options: {
                        urls: [config.getOrThrow<string>('RABBITMQ_URL')],
                        queue: config.getOrThrow<string>('AUTH_QUEUE'),
                        queueOptions: {
                            durable: true,
                        },
                    },
                }),
            },
            {
                name: EVENT_SERVICE,
                imports: [ConfigModule],
                inject: [ConfigService],
                useFactory: (config: ConfigService) => ({
                    transport: Transport.RMQ,
                    options: {
                        urls: [config.getOrThrow<string>('RABBITMQ_URL')],
                        queue: config.getOrThrow<string>('EVENT_QUEUE'),
                        queueOptions: {
                            durable: true,
                        },
                    },
                }),
            },
            {
                name: INVENTORY_SERVICE,
                imports: [ConfigModule],
                inject: [ConfigService],
                useFactory: (config: ConfigService) => ({
                    transport: Transport.RMQ,
                    options: {
                        urls: [config.getOrThrow<string>('RABBITMQ_URL')],
                        queue: config.getOrThrow<string>('INVENTORY_QUEUE'),
                        queueOptions: {
                            durable: true,
                        },
                    },
                }),
            },
            {
                name: BOOKING_SERVICE,
                imports: [ConfigModule],
                inject: [ConfigService],
                useFactory: (config: ConfigService) => ({
                    transport: Transport.RMQ,
                    options: {
                        urls: [config.getOrThrow<string>('RABBITMQ_URL')],
                        queue: config.getOrThrow<string>('BOOKING_QUEUE'),
                        queueOptions: {
                            durable: true,
                        },
                    },
                }),
            }
        ]),
    ],
    exports: [ClientsModule],
})
export class MessagingModule {}