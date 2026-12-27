import { HttpException, Injectable } from '@nestjs/common';
import { SeatInitDto } from './models/seats.init.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { ShowSeatsEntity } from './models/show-seats.entity';
import { SeatsStatusUpdateDto } from './models/seats-status-update.dto';
import { SeatStatusEnum } from './models/seats-status.enum';
import { Cron, CronExpression } from '@nestjs/schedule';


@Injectable()
export class SeatsService {
  constructor(
    @InjectRepository(ShowSeatsEntity)
    private readonly seatRepo: Repository<ShowSeatsEntity>,
    private readonly dataSoure: DataSource,
  ) {}

  async initializeSeats(seatInitPayload: SeatInitDto) {
    const showId = seatInitPayload.show_id;
    const showSeats = await this.seatRepo.find({
      where: {
        showId: showId,
      },
    });
    if (showSeats.length > 0) {
      throw new HttpException('Seats already initialized for this show', 400);
    }
    const venueSeats = await this.getVenueSeatData(showId);
    const queryRunner = this.dataSoure.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      for (const venueSeat of venueSeats) {
        const seat = queryRunner.manager.create(ShowSeatsEntity, {
          showId: showId,
          seatNumber: venueSeat.seat_number,
          venueSeatId: venueSeat.id,
          status: SeatStatusEnum.AVAILABLE,
        });
        await queryRunner.manager.save(seat);
      }
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
  private async getVenueSeatData(showId: string) {
    const url = `http://localhost:3008/api/shows/expected-seats/${showId}`;
    const response = await fetch(url);
    const venueSeats = await response.json();
    return venueSeats;
  }

  async cancelSeatStatus(
    cancelSeatStatusPayload: SeatsStatusUpdateDto,
  ) {
    cancelSeatStatusPayload.newStatus = SeatStatusEnum.AVAILABLE;
    return await this.editStatusSeat(cancelSeatStatusPayload);
  }

  async getShowHeatMap(showId: string) {
    const shows = await this.seatRepo.find({
      where: { showId },
    });
    return shows;
  }

  async holdSeatStatus(editSeatPayload: SeatsStatusUpdateDto) {
    editSeatPayload.newStatus = SeatStatusEnum.HELD;
    return await this.editStatusSeat(editSeatPayload);
  }
  async confirmSeatStatus(editSeatPayload: SeatsStatusUpdateDto) {
    editSeatPayload.newStatus = SeatStatusEnum.BOOKED;
    return await this.editStatusSeat(editSeatPayload);
  }

  private async editStatusSeat(editSeatPayload: SeatsStatusUpdateDto) {
    try {
      const fiveMinutesFromNow = new Date(Date.now() + 5 * 60 * 1000);
      await this.dataSoure.transaction(async (transectionManager) => {
        const txSeatRepo = transectionManager.getRepository(ShowSeatsEntity);
        await txSeatRepo.update(
          { id: In(editSeatPayload.seatIds) },
          {
            status: editSeatPayload.newStatus,
            bookingId: editSeatPayload.bookingId
              ? editSeatPayload.bookingId
              : null,
            bookingRequestId: editSeatPayload.bookingRequestId
              ? editSeatPayload.bookingRequestId
              : null,
            holdExpiringAt: editSeatPayload.newStatus === SeatStatusEnum.HELD
              ? fiveMinutesFromNow
              : null,
            heldAt: editSeatPayload.newStatus === SeatStatusEnum.HELD
              ? new Date()
              : null,
          },
        );
      });
      return { message: 'Seat Status have been changed', HTTPStatus: 200 };
    } catch (err) {
      if (err instanceof HttpException) return err;
      throw new Error('Error while holding seats ' + err.message);
    }
  }
  @Cron(CronExpression.EVERY_MINUTE)
    async releaseExpiredHolds() {
        try {
            const result = await this.seatRepo
                .createQueryBuilder()
                .update(ShowSeatsEntity)
                .set({
                    status: SeatStatusEnum.AVAILABLE,
                    bookingRequestId: null,
                    bookingId: null,
                    heldAt: null,
                    holdExpiringAt: null
                })
                .where('status = :status', {
                    status: SeatStatusEnum.HELD
                })
                .andWhere('holdExpiringAt <= CURRENT_TIMESTAMP')
                .execute();

            if ((result.affected ?? 0) > 0) {
                console.log(
                    `Released ${result.affected} expired seats`
                );
            }
            return { message: 'Expired holds released successfully', HTTPStatus: 200 };

        } catch (error) {
            console.error(
                'Failed to release expired seat holds',
                error.stack
            );
        }
    }
}
