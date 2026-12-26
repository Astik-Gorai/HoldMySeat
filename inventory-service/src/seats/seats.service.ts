import { HttpException, Injectable } from '@nestjs/common';
import { SeatInitDto } from './models/seats.init.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { ShowVenueSeatsEntity } from './models/show-seats.entity';
import { SeatsStatusUpdateDto } from './models/seats-status-update.dto';
import { SeatStatusEnum } from './models/seats-status.enum';

@Injectable()
export class SeatsService {
    constructor(
        @InjectRepository(ShowVenueSeatsEntity) private readonly seatRepo: Repository<ShowVenueSeatsEntity>,
        private readonly dataSoure: DataSource
    ){}

    async initializeSeats(seatInitPayload: SeatInitDto) {
        const seatsToCreate: ShowVenueSeatsEntity[] = [];
        const seats = []

        // We need to fetch seat details from the event-catalog-service
        
        seats.forEach(seat => {
            const showSeat = this.seatRepo.create({
                venue_seat_id: seat.venue_seat_id
            });
            
            seatsToCreate.push(showSeat);
        });
    
        if (seatsToCreate.length === 0) return;
        await this.dataSoure.transaction(async (txManager)=>{
            const txSeatRepo = txManager.getRepository(ShowVenueSeatsEntity)
            // Save with 'chunk' configuration to protect database memory boundaries
            await txSeatRepo.save(seatsToCreate, { chunk: 500 });
        })
        
    }

    async cancelSeatStatus(userId: string,cancelSeatStatusPayload:SeatsStatusUpdateDto ){
        cancelSeatStatusPayload.newStatus = SeatStatusEnum.AVAILABLE;
        try{
            await this.dataSoure.transaction(async (manager)=>{
                const txSeatRepo = manager.getRepository(ShowVenueSeatsEntity);
                const seats = await txSeatRepo.find({
                    where:{
                        id : In(cancelSeatStatusPayload.seatIds) 
                    }  
                })
                seats.forEach(seat => {
                    if(seat.status != SeatStatusEnum.HELD)
                            throw new Error('Seats are not booked yet, you cant cancel them')
                })
                await txSeatRepo.update(
                    {id: In(cancelSeatStatusPayload.seatIds)},
                    {status: cancelSeatStatusPayload.newStatus,
                        hold_by: null,
                        hold_until: null
                    }
                )

            })
            return {
                success: true,
              };
        }catch(err){
            throw new Error('Error while cancelling the seats '+err.message)
        }
    }

    async getShowHeatMap(showId:string){
        const shows = await this.seatRepo.find({
            where:{show_id: showId}
        })
        return shows
    }

    async holdSeatStatus(editSeatPayload: SeatsStatusUpdateDto){
        editSeatPayload.newStatus = SeatStatusEnum.HELD;
        try{
            const fiveMinutesFromNow = new Date(Date.now() + 5 * 60 * 1000);
            await this.dataSoure.transaction(async (manager)=>{
                const txSeatRepo = manager.getRepository(ShowVenueSeatsEntity);
                const seats = await txSeatRepo.find({
                    where:{
                        id : In(editSeatPayload.seatIds) 
                    }  
                })
                seats.forEach(seat => {
                    if(seat.status != SeatStatusEnum.AVAILABLE)
                            throw new Error('Seats are not available')
                })
                await txSeatRepo.update(
                    {id: In(editSeatPayload.seatIds)},
                    {status: editSeatPayload.newStatus,
                        hold_by: editSeatPayload.userId,
                        hold_until: fiveMinutesFromNow
                    }
                )

            })
            return {
                success: true,
              };
        }catch(err){
            throw new Error('Error while holding the seats '+err.message)
        }
    }

    async editStatusSeat(editSeatPayload: SeatsStatusUpdateDto){
        try{
            const fiveMinutesFromNow = new Date(Date.now() + 5 * 60 * 1000);
            await this.dataSoure.transaction( async (transectionManager) =>{
                const txSeatRepo = transectionManager.getRepository(ShowVenueSeatsEntity);
                await txSeatRepo.update(
                    {id: In(editSeatPayload.seatIds)},
                    {status: editSeatPayload.newStatus,
                        hold_by: editSeatPayload.userId,
                        hold_until: fiveMinutesFromNow
                    }
                )

            })
            return {message: 'Seat Status have been changed'}
        }catch(err){
            if(err instanceof HttpException) return err;
            throw new Error('Error while holding seats '+err.message);
        }
    }

    






}