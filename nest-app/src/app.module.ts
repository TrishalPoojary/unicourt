import { Module, OnModuleInit } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CasesModule } from './cases/cases.module';
import { KbModule } from './knowledge-base/kb.module';
import { UsersService } from './users/users.service';
import { CasesService } from './cases/cases.service';
import { KbService } from './knowledge-base/kb.service';
import { User } from './users/user.entity';
import { Case } from './cases/case.entity';
import { KnowledgeBase } from './knowledge-base/kb.entity';
import { CaseKnowledgeBase } from './knowledge-base/case-kb.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DB_HOST || 'localhost',
      port: Number.parseInt(process.env.DB_PORT || '3306'),
      username: process.env.DB_USERNAME || 'root',
      password: process.env.DB_PASSWORD || 'Trishal@1997',
      database: process.env.DB_DATABASE || 'testDB',
      entities: [User, Case, KnowledgeBase, CaseKnowledgeBase],
      synchronize: true,
      dropSchema: true,
    }),
    AuthModule,
    UsersModule,
    CasesModule,
    KbModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements OnModuleInit {
  constructor(
    private readonly usersService: UsersService,
    private readonly casesService: CasesService,
    private readonly kbService: KbService,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.usersService.seedUsers();
    await this.casesService.seedCases();
    await this.kbService.seedKnowledgeBase();
  }
}
