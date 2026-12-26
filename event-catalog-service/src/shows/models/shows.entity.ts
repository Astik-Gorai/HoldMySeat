import { Column, Entity, JoinColumn, ManyToOne, OneToMany, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { EventEntity } from "../../events/models/entities/event.entity";
import { VenuesEntity } from "../../venues/models/venues.entity";
import { ShowStatus } from "../../events/models/constants";



@Entity('shows')
export class ShowEntity{
    @PrimaryGeneratedColumn('uuid')
    id: string

    @ManyToOne(()=>EventEntity,(event)=>event.shows)
    event: EventEntity

     
    @ManyToOne(()=>VenuesEntity, (venueEntity)=> venueEntity.shows)
    venue: VenuesEntity


    @Column({
        type: 'enum',
        enum: ShowStatus,
        default: ShowStatus.PENDING,
    })
    status: ShowStatus


    @Column({
        name: 'start_time'
    })
    startTime: Date

    @Column({
        name: 'end_time'
    })
    endTime: Date
}