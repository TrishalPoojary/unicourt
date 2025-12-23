import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { KbService } from './kb.service';
import { KbController } from './kb.controller';
import { KnowledgeBase } from './kb.entity';
import { CaseKnowledgeBase } from './case-kb.entity';

@Module({
  imports: [TypeOrmModule.forFeature([KnowledgeBase, CaseKnowledgeBase])],
  controllers: [KbController],
  providers: [KbService],
  exports: [KbService],
})
export class KbModule {}
