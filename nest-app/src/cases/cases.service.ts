import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Case } from './case.entity';
import { CreateCaseDto } from './dto/create-case.dto';
import { QueryCaseDto } from './dto/query-case.dto';
import { CaseStatus } from './enums/case-status.enum';
import { CasePriority } from './enums/case-priority.enum';

@Injectable()
export class CasesService {
  constructor(
    @InjectRepository(Case)
    private readonly caseRepository: Repository<Case>,
  ) {}

  async create(createCaseDto: CreateCaseDto): Promise<Case> {
    const caseEntity = this.caseRepository.create(createCaseDto);
    return this.caseRepository.save(caseEntity);
  }

  async findAll(
    query: QueryCaseDto,
  ): Promise<{ data: Case[]; total: number; page: number; pageSize: number }> {
    const page = query.page || 1;
    const pageSize = query.pageSize || 10;
    const skip = (page - 1) * pageSize;

    const queryBuilder = this.caseRepository
      .createQueryBuilder('case')
      .leftJoinAndSelect('case.creator', 'creator');

    if (query.search) {
      queryBuilder.andWhere(
        '(case.title LIKE :search OR case.description LIKE :search)',
        { search: `%${query.search}%` },
      );
    }

    if (query.status) {
      queryBuilder.andWhere('case.status = :status', { status: query.status });
    }

    if (query.priority) {
      queryBuilder.andWhere('case.priority = :priority', {
        priority: query.priority,
      });
    }

    queryBuilder.orderBy('case.createdAt', 'DESC').skip(skip).take(pageSize);

    const [data, total] = await queryBuilder.getManyAndCount();

    return {
      data,
      total,
      page,
      pageSize,
    };
  }

  async findOne(id: number): Promise<Case> {
    const caseEntity = await this.caseRepository.findOne({
      where: { id },
      relations: ['creator'],
    });

    if (!caseEntity) {
      throw new NotFoundException(`Case with ID ${id} not found`);
    }

    return caseEntity;
  }

  async update(id: number, updateCaseDto: Partial<Case>): Promise<Case> {
    const caseToUpdate = await this.findOne(id);
    if (!caseToUpdate) {
      throw new NotFoundException(`Case with ID ${id} not found`);
    }
    Object.assign(caseToUpdate, updateCaseDto);
    return this.caseRepository.save(caseToUpdate);
  }

  async seedCases(): Promise<void> {
    const count = await this.caseRepository.count();
    if (count > 0) {
      return;
    }

    const statuses = [
      CaseStatus.OPEN,
      CaseStatus.IN_PROGRESS,
      CaseStatus.CLOSED,
    ];
    const priorities = [
      CasePriority.LOW,
      CasePriority.MEDIUM,
      CasePriority.HIGH,
    ];
    const titles = [
      'Login authentication failing',
      'Payment gateway timeout',
      'Database connection error',
      'UI alignment issues',
      'Email notification not working',
      'Search feature returning wrong results',
      'File upload size limit exceeded',
      'Session timeout too short',
      'API rate limiting needed',
      'Mobile app crashes on startup',
      'Password reset link expired',
      'Dashboard loading slowly',
      'Export to CSV not working',
      'User profile image not displaying',
      'Navigation menu not responsive',
      'Chart data visualization incorrect',
      'Third-party integration broken',
      'SSL certificate expiring soon',
      'Memory leak in background process',
      'Logs not rotating properly',
      'Backup process failing',
      'Cache invalidation issues',
      'Dropdown values not loading',
      'Form validation errors',
      'Print functionality broken',
      'Timezone conversion incorrect',
      'Sorting not working properly',
      'Filter reset button missing',
      'Breadcrumb navigation broken',
      'Footer links not working',
      'Translation missing for new features',
      'Dark mode theme issues',
      'Keyboard shortcuts not working',
      'Auto-save feature failing',
      'Notification badge count wrong',
      'Video playback stuttering',
      'Audio quality degradation',
      'Image compression too aggressive',
      'Webhook delivery failures',
      'API documentation outdated',
      'Performance degradation under load',
      'Database indexes missing',
      'Query optimization needed',
      'Connection pool exhaustion',
      'Memory usage spike',
      'Disk space running low',
      'Network latency issues',
      'Load balancer misconfiguration',
      'CDN cache not working',
      'Security vulnerability found',
    ];

    const descriptions = [
      'Users are unable to log in with correct credentials',
      'Payment transactions timing out after 30 seconds',
      'Application cannot connect to the database',
      'UI elements are misaligned on mobile devices',
      'Email notifications are not being sent to users',
      'Search returns irrelevant or outdated results',
      'Users cannot upload files larger than 5MB',
      'User sessions expire too quickly causing frustration',
      'Need to implement rate limiting to prevent abuse',
      'Mobile application crashes immediately on launch',
      'Password reset links expire before users can use them',
      'Dashboard takes more than 10 seconds to load',
      'CSV export feature is not generating files',
      'User profile images are not displaying correctly',
      'Navigation menu does not work on mobile screens',
      'Charts are displaying incorrect or missing data',
      'Integration with third-party service is broken',
      'SSL certificate will expire in 30 days',
      'Background process consuming excessive memory',
      'Application logs are not being rotated properly',
      'Scheduled backup process is failing silently',
      'Cache is not being invalidated after updates',
      'Dropdown menus are not loading values',
      'Form validation is showing incorrect error messages',
      'Print button is not working in reports',
      'Timezone conversions are showing wrong times',
      'Table sorting is not working for some columns',
      'Filter reset button is missing from the UI',
      'Breadcrumb navigation is showing wrong path',
      'Footer links are returning 404 errors',
      'New features are missing translations',
      'Dark mode theme has contrast issues',
      'Keyboard shortcuts are not responding',
      'Auto-save feature is not saving changes',
      'Notification badge shows incorrect count',
      'Video playback is stuttering on some devices',
      'Audio quality is poor in recordings',
      'Image compression is too aggressive losing quality',
      'Webhook events are not being delivered',
      'API documentation needs to be updated',
      'System performance degrades under high load',
      'Database queries are missing proper indexes',
      'Slow queries need optimization',
      'Database connection pool is exhausted',
      'Application memory usage is spiking',
      'Server disk space is running low',
      'High network latency affecting performance',
      'Load balancer is not distributing traffic evenly',
      'CDN cache is not working properly',
      'Security audit found critical vulnerability',
    ];

    const cases: Array<{
      title: string;
      description: string;
      status: CaseStatus;
      priority: CasePriority;
      createdBy: number;
    }> = [];

    for (let i = 0; i < 50000; i++) {
      const titleIndex = i % titles.length;
      const descIndex = i % descriptions.length;

      cases.push({
        title: `${titles[titleIndex]} #${Math.floor(i / titles.length) + 1}`,
        description: descriptions[descIndex],
        status: statuses[i % 3],
        priority: priorities[i % 3],
        createdBy: (i % 2) + 1,
      });
    }

    await this.caseRepository.save(cases);
  }
}
