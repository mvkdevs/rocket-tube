import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('schedule_rules')
export class ScheduleRule {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  userId!: string;

  @Column()
  name!: string;

  @Column({ type: 'text' })
  frequency!: 'daily' | 'weekdays' | 'weekly' | 'interval';

  @Column({ type: 'text', nullable: true })
  weekDays!: string;

  @Column({ nullable: true })
  intervalDays!: number;

  @Column()
  time!: string;

  @Column({ default: 'America/Sao_Paulo' })
  timezone!: string;

  @Column({ default: true })
  isActive!: boolean;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
