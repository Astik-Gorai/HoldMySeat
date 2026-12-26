import { Optional } from "@nestjs/common";
import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";



@Entity('user_sessions')
export class UsersSession {

    @PrimaryGeneratedColumn('uuid')
    @Index()
    session_id: string

    @Column()
    user_id: string;

    @Column({ nullable: true })
    refresh_hash: string;



}