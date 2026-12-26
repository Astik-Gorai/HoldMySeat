import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { ShowEntity } from "../../shows/models/shows.entity";
import { VenueSeatsEntity } from "./venue_seats.entity";



@Entity('venues')
export class VenuesEntity{
    @PrimaryGeneratedColumn()
    id: string

    @Column()
    name:string

    @Column()
    city: string

    @Column()
    full_address: string

    @Column({
        name: 'pin_code'
    })
    pinCode:number


    @Column({
        default: 0
    })
    capacity:number




    @Column()
    district: string

    @Column()
    state: string
    

    @CreateDateColumn({
        name: 'created_at'
    })
    createdAt: Date

    @OneToMany(() => VenueSeatsEntity, (seat) => seat.venue)
    seats: VenueSeatsEntity[];

    @OneToMany(()=>ShowEntity,(eventShow)=>eventShow.venue)
    shows: ShowEntity[]
}