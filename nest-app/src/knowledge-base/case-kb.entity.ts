import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { Case } from '../cases/case.entity';
import { KnowledgeBase } from './kb.entity';

@Entity('case_kb')
export class CaseKnowledgeBase {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  caseId: number;

  @Column()
  kbId: string;

  @ManyToOne(() => Case, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'caseId' })
  case: Case;

  @ManyToOne(() => KnowledgeBase, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'kbId' })
  knowledgeBase: KnowledgeBase;

  @CreateDateColumn()
  linkedAt: Date;
}
