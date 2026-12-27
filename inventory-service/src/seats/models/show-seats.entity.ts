import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";
import { SeatStatusEnum } from "./seats-status.enum";


@Entity('show_seats')
export class ShowSeatsEntity {
    @PrimaryGeneratedColumn('uuid')
    id: string

    @Column({
        name: 'show_id'
    })
    showId: string


    @Column({
        name: 'venue_seat_id',
    })
    venueSeatId: string

    @Column({
        name: 'booking_req_id',
        nullable: true,
        default: null
    })
    bookingRequestId: string|null

    @Column({
        name: 'booking_id',
        nullable: true,
        default: null
    })
    bookingId: string|null

    @Column({
        name: 'price',
        nullable: true,
        default: 250
    })
    price: number

    @Column({
        type: 'enum',
        enum: SeatStatusEnum,
        default: SeatStatusEnum.AVAILABLE
    })
    status: SeatStatusEnum


    @Column({
        default: null,
        nullable: true,
        type: 'timestamp',
        name: 'held_at'
    })
    heldAt: Date|null

    @Column({
        default: null,
        nullable: true,
        type: 'timestamp',
        name: 'hold_expiring_at'
    })
    holdExpiringAt: Date | null

}