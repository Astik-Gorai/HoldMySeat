import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { VenuesEntity } from "./venues.entity";

@Entity('venue_seats')
export class VenueSeatsEntity{
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'seat_number' })
    seatNumber: number;

    @Column({ name: 'seat_label' })
    seatLabel: string;

    @Column({ name: 'row_number' })
    row_number: number;

    @Column({ name: 'x_position' })
    xPosition: number;

    @Column({name: 'is_active', default: true})
    isActive: boolean;



    @ManyToOne(() => VenuesEntity, (venue) => venue.seats)
    @JoinColumn({ name: 'venue_id' })
    venue: VenuesEntity;

}