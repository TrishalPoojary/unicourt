import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { KnowledgeBase } from './kb.entity';
import { CaseKnowledgeBase } from './case-kb.entity';
import { CreateKbDto } from './dto/create-kb.dto';
import { UpdateKbDto } from './dto/update-kb.dto';
import { QueryKbDto } from './dto/query-kb.dto';
import { LinkKbCaseDto } from './dto/link-kb-case.dto';

@Injectable()
export class KbService {
  constructor(
    @InjectRepository(KnowledgeBase)
    private readonly kbRepository: Repository<KnowledgeBase>,
    @InjectRepository(CaseKnowledgeBase)
    private readonly caseKbRepository: Repository<CaseKnowledgeBase>,
  ) {}

  async create(createKbDto: CreateKbDto): Promise<KnowledgeBase> {
    const kb = this.kbRepository.create(createKbDto);
    return this.kbRepository.save(kb);
  }

  async findAll(query: QueryKbDto): Promise<{
    data: KnowledgeBase[];
    total: number;
    page: number;
    pageSize: number;
  }> {
    const page = query.page || 1;
    const pageSize = query.pageSize || 10;
    const skip = (page - 1) * pageSize;

    const queryBuilder = this.kbRepository
      .createQueryBuilder('kb')
      .leftJoinAndSelect('kb.creator', 'creator');

    if (query.search) {
      queryBuilder.andWhere('kb.title LIKE :search', {
        search: `%${query.search}%`,
      });
    }

    if (query.tags) {
      const tagsArray = query.tags.split(',').map((tag) => tag.trim());
      tagsArray.forEach((tag, index) => {
        queryBuilder.andWhere(`kb.tags LIKE :tag${index}`, {
          [`tag${index}`]: `%${tag}%`,
        });
      });
    }

    queryBuilder.orderBy('kb.createdAt', 'DESC').skip(skip).take(pageSize);

    const [data, total] = await queryBuilder.getManyAndCount();

    return {
      data,
      total,
      page,
      pageSize,
    };
  }

  async findOne(id: string): Promise<KnowledgeBase | null> {
    return this.kbRepository.findOne({
      where: { id },
      relations: ['creator'],
    });
  }

  async update(
    id: string,
    updateKbDto: UpdateKbDto,
  ): Promise<KnowledgeBase | null> {
    await this.kbRepository.update(id, updateKbDto);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    await this.kbRepository.delete(id);
  }

  async linkToCase(linkDto: LinkKbCaseDto): Promise<CaseKnowledgeBase[]> {
    const existingLinks = await this.caseKbRepository.find({
      where: { caseId: linkDto.caseId },
    });

    const existingKbIds = existingLinks.map((link) => link.kbId);
    const newKbIds = linkDto.kbIds.filter(
      (kbId) => !existingKbIds.includes(kbId),
    );

    const newLinks = newKbIds.map((kbId) =>
      this.caseKbRepository.create({
        caseId: linkDto.caseId,
        kbId,
      }),
    );

    return this.caseKbRepository.save(newLinks);
  }

  async getLinkedKbForCase(caseId: number): Promise<KnowledgeBase[]> {
    const links = await this.caseKbRepository.find({
      where: { caseId },
      relations: ['knowledgeBase', 'knowledgeBase.creator'],
    });

    return links.map((link) => link.knowledgeBase);
  }

  async unlinkFromCase(kbId: string, caseId: number): Promise<void> {
    await this.caseKbRepository.delete({ kbId, caseId });
  }

  async seedKnowledgeBase(): Promise<void> {
    const count = await this.kbRepository.count();
    if (count > 0) {
      return;
    }

    const articles = [
      {
        title: 'How to Reset Your Password',
        content:
          '# Password Reset Guide\n\n## Steps to Reset\n1. Click on "Forgot Password" link\n2. Enter your email address\n3. Check your email for reset link\n4. Click the link and enter new password\n\n**Note:** Reset links expire after 1 hour.',
        tags: ['authentication', 'password', 'security'],
        createdBy: 1,
      },
      {
        title: 'Database Connection Best Practices',
        content:
          '# Database Connection Management\n\n## Connection Pooling\n- Use connection pools to manage database connections\n- Set appropriate pool size based on load\n- Monitor connection usage\n\n## Timeouts\n- Configure connection timeouts\n- Implement retry logic\n- Handle connection failures gracefully',
        tags: ['database', 'performance', 'best-practices'],
        createdBy: 1,
      },
      {
        title: 'API Rate Limiting Implementation',
        content:
          '# API Rate Limiting\n\n## Why Rate Limiting?\nPrevents abuse and ensures fair usage of API resources.\n\n## Implementation\n```javascript\nconst rateLimit = require("express-rate-limit");\nconst limiter = rateLimit({\n  windowMs: 15 * 60 * 1000,\n  max: 100\n});\n```',
        tags: ['api', 'security', 'performance'],
        createdBy: 1,
      },
      {
        title: 'Mobile Responsive Design Guidelines',
        content:
          '# Responsive Design Checklist\n\n- Use flexible grid layouts\n- Implement media queries\n- Test on multiple devices\n- Optimize images for mobile\n- Use mobile-first approach\n- Ensure touch-friendly UI elements',
        tags: ['ui', 'mobile', 'design'],
        createdBy: 2,
      },
      {
        title: 'Email Notification Setup',
        content:
          '# Email Configuration\n\n## SMTP Settings\n- Host: smtp.example.com\n- Port: 587\n- TLS: Enabled\n\n## Template Variables\nUse {{username}}, {{link}}, {{date}} in templates.',
        tags: ['email', 'configuration', 'notifications'],
        createdBy: 2,
      },
      {
        title: 'File Upload Security',
        content:
          '# Secure File Upload\n\n## Validation\n- Check file type and extension\n- Limit file size\n- Scan for viruses\n- Use secure storage\n\n## Best Practices\n- Generate unique filenames\n- Store outside web root\n- Implement access controls',
        tags: ['security', 'file-upload', 'validation'],
        createdBy: 1,
      },
      {
        title: 'Session Management',
        content:
          '# Session Security\n\n## Configuration\n- Set appropriate timeout\n- Use secure cookies\n- Implement CSRF protection\n- Regenerate session IDs\n\n## Monitoring\nTrack active sessions and detect anomalies.',
        tags: ['security', 'session', 'authentication'],
        createdBy: 1,
      },
      {
        title: 'Search Optimization Techniques',
        content:
          '# Search Performance\n\n## Indexing\n- Create full-text indexes\n- Use appropriate data types\n- Regular index maintenance\n\n## Query Optimization\n- Use EXPLAIN to analyze queries\n- Implement caching\n- Consider Elasticsearch for advanced search',
        tags: ['search', 'performance', 'database'],
        createdBy: 2,
      },
      {
        title: 'SSL Certificate Renewal',
        content:
          "# SSL Certificate Management\n\n## Renewal Process\n1. Generate new CSR\n2. Submit to CA\n3. Verify domain ownership\n4. Install new certificate\n5. Test configuration\n\n## Automation\nUse Let's Encrypt with certbot for automatic renewal.",
        tags: ['ssl', 'security', 'devops'],
        createdBy: 1,
      },
      {
        title: 'Memory Leak Detection',
        content:
          '# Finding Memory Leaks\n\n## Tools\n- Chrome DevTools Memory Profiler\n- Node.js --inspect flag\n- Heap snapshots\n\n## Common Causes\n- Uncleared timers\n- Event listener leaks\n- Closure references\n- Global variables',
        tags: ['debugging', 'performance', 'memory'],
        createdBy: 1,
      },
      {
        title: 'Log Rotation Strategy',
        content:
          '# Log Management\n\n## Rotation Rules\n- Rotate daily or when size exceeds 100MB\n- Keep 30 days of logs\n- Compress old logs\n- Archive to external storage\n\n## Tools\n- logrotate (Linux)\n- Winston with rotating-file transport (Node.js)',
        tags: ['logging', 'devops', 'maintenance'],
        createdBy: 2,
      },
      {
        title: 'Backup and Recovery Procedures',
        content:
          '# Backup Strategy\n\n## Types\n- Full backup: Weekly\n- Incremental backup: Daily\n- Transaction logs: Hourly\n\n## Testing\nRegularly test restore procedures to ensure data integrity.',
        tags: ['backup', 'disaster-recovery', 'database'],
        createdBy: 1,
      },
      {
        title: 'Cache Invalidation Strategies',
        content:
          '# Cache Management\n\n## Invalidation Methods\n1. **TTL-based**: Set expiration time\n2. **Event-based**: Invalidate on data changes\n3. **Manual**: Clear specific cache keys\n\n## Best Practices\n- Use cache tags for related data\n- Implement cache warming\n- Monitor hit/miss ratios',
        tags: ['caching', 'performance', 'optimization'],
        createdBy: 1,
      },
      {
        title: 'Form Validation Best Practices',
        content:
          '# Client and Server Validation\n\n## Client-Side\n- Provide immediate feedback\n- Use HTML5 validation attributes\n- Implement custom validators\n\n## Server-Side\n- Never trust client input\n- Sanitize data\n- Return clear error messages',
        tags: ['validation', 'forms', 'security'],
        createdBy: 2,
      },
      {
        title: 'Print Stylesheet Design',
        content:
          '# Print-Friendly Pages\n\n## CSS Tips\n```css\n@media print {\n  .no-print { display: none; }\n  a[href]:after { content: " (" attr(href) ")"; }\n  body { font-size: 12pt; }\n}\n```\n\n## Testing\nUse browser print preview during development.',
        tags: ['css', 'print', 'ui'],
        createdBy: 2,
      },
      {
        title: 'Timezone Handling Guide',
        content:
          '# Working with Timezones\n\n## Best Practices\n- Store all times in UTC\n- Convert to local time on display\n- Use libraries like moment-timezone or date-fns-tz\n\n## Common Pitfalls\n- DST transitions\n- Inconsistent timezone databases',
        tags: ['datetime', 'internationalization', 'best-practices'],
        createdBy: 1,
      },
      {
        title: 'Table Sorting Implementation',
        content:
          '# Sortable Tables\n\n## Frontend\n- Add sort indicators\n- Handle multiple columns\n- Remember sort state\n\n## Backend\n- Sanitize sort parameters\n- Support multiple sort fields\n- Implement default sorting\n- Use database indexes',
        tags: ['ui', 'database', 'sorting'],
        createdBy: 2,
      },
      {
        title: 'Accessibility Guidelines',
        content:
          '# Web Accessibility (WCAG)\n\n## Key Principles\n- Perceivable: Alt text for images\n- Operable: Keyboard navigation\n- Understandable: Clear labels\n- Robust: Semantic HTML\n\n## Testing Tools\n- axe DevTools\n- WAVE\n- Screen readers',
        tags: ['accessibility', 'ui', 'best-practices'],
        createdBy: 1,
      },
      {
        title: 'Dark Mode Implementation',
        content:
          '# Dark Theme Support\n\n## CSS Variables\n```css\n:root {\n  --bg-color: #ffffff;\n  --text-color: #000000;\n}\n\n[data-theme="dark"] {\n  --bg-color: #1a1a1a;\n  --text-color: #ffffff;\n}\n```\n\n## Considerations\n- Color contrast ratios\n- Image adjustments\n- User preference detection',
        tags: ['ui', 'theme', 'css'],
        createdBy: 2,
      },
      {
        title: 'Keyboard Shortcuts Setup',
        content:
          '# Keyboard Navigation\n\n## Common Shortcuts\n- Ctrl+S: Save\n- Ctrl+N: New\n- /: Focus search\n- ?: Show help\n\n## Implementation\nUse libraries like Mousetrap or hotkeys-js for cross-browser support.',
        tags: ['ui', 'accessibility', 'ux'],
        createdBy: 1,
      },
      {
        title: 'Auto-Save Feature Design',
        content:
          '# Implementing Auto-Save\n\n## Strategy\n- Debounce user input (e.g., 2 seconds)\n- Show save status indicator\n- Handle conflicts gracefully\n- Store drafts locally\n\n## Error Handling\n- Queue failed saves\n- Retry with exponential backoff\n- Notify user of issues',
        tags: ['ux', 'features', 'javascript'],
        createdBy: 2,
      },
      {
        title: 'Notification System Architecture',
        content:
          '# Real-time Notifications\n\n## Technologies\n- WebSockets for real-time updates\n- Server-Sent Events (SSE)\n- Push notifications\n\n## Database Design\n- Store notification history\n- Track read/unread status\n- Support notification preferences',
        tags: ['notifications', 'real-time', 'architecture'],
        createdBy: 1,
      },
      {
        title: 'Video Streaming Optimization',
        content:
          '# Video Performance\n\n## Encoding\n- Use H.264 for compatibility\n- Multiple quality levels\n- Adaptive bitrate streaming\n\n## CDN Integration\n- Use CDN for video delivery\n- Edge caching\n- Geo-location routing',
        tags: ['video', 'performance', 'cdn'],
        createdBy: 1,
      },
      {
        title: 'Audio Processing Guidelines',
        content:
          '# Audio Best Practices\n\n## Format Selection\n- MP3 for wide compatibility\n- AAC for better quality\n- Opus for low latency\n\n## Quality Settings\n- 128kbps for speech\n- 192kbps+ for music\n- Use noise reduction filters',
        tags: ['audio', 'media', 'quality'],
        createdBy: 2,
      },
      {
        title: 'Image Optimization Techniques',
        content:
          '# Image Performance\n\n## Compression\n- Use WebP format\n- Implement lazy loading\n- Responsive images with srcset\n\n## Tools\n- ImageOptim\n- TinyPNG\n- Sharp (Node.js)\n\n## CDN Integration\nUse image transformation services.',
        tags: ['images', 'performance', 'optimization'],
        createdBy: 1,
      },
      {
        title: 'Webhook Implementation Guide',
        content:
          '# Webhook System\n\n## Design\n- Asynchronous processing\n- Retry mechanism\n- Signature verification\n- Delivery confirmation\n\n## Security\n- HMAC signatures\n- HTTPS only\n- IP whitelist\n- Rate limiting',
        tags: ['webhooks', 'api', 'integration'],
        createdBy: 1,
      },
      {
        title: 'API Documentation Standards',
        content:
          '# API Docs Best Practices\n\n## Content\n- Clear endpoint descriptions\n- Request/response examples\n- Error codes and messages\n- Authentication details\n\n## Tools\n- Swagger/OpenAPI\n- Postman Collections\n- API Blueprint',
        tags: ['api', 'documentation', 'best-practices'],
        createdBy: 2,
      },
      {
        title: 'Load Testing Strategy',
        content:
          '# Performance Testing\n\n## Tools\n- Apache JMeter\n- k6\n- Gatling\n- Locust\n\n## Metrics\n- Response time\n- Throughput\n- Error rate\n- Resource utilization\n\n## Process\n1. Define scenarios\n2. Establish baseline\n3. Run tests\n4. Analyze results',
        tags: ['performance', 'testing', 'devops'],
        createdBy: 1,
      },
      {
        title: 'Database Index Strategy',
        content:
          '# Index Optimization\n\n## When to Index\n- Columns in WHERE clauses\n- JOIN columns\n- ORDER BY columns\n- Foreign keys\n\n## Considerations\n- Indexes slow INSERT/UPDATE\n- Monitor index usage\n- Remove unused indexes\n- Composite indexes for multiple columns',
        tags: ['database', 'performance', 'optimization'],
        createdBy: 1,
      },
      {
        title: 'SQL Query Optimization',
        content:
          '# Query Performance\n\n## Techniques\n- Use EXPLAIN to analyze\n- Avoid SELECT *\n- Use appropriate JOINs\n- Limit result sets\n- Use prepared statements\n\n## Anti-patterns\n- N+1 queries\n- Subqueries in SELECT\n- Functions on indexed columns',
        tags: ['database', 'sql', 'optimization'],
        createdBy: 2,
      },
      {
        title: 'Connection Pool Management',
        content:
          '# Pool Configuration\n\n## Settings\n- Min pool size: 5\n- Max pool size: 20\n- Connection timeout: 30s\n- Idle timeout: 10m\n\n## Monitoring\n- Active connections\n- Wait time\n- Connection errors\n\n## Troubleshooting\nCheck for connection leaks.',
        tags: ['database', 'performance', 'configuration'],
        createdBy: 1,
      },
      {
        title: 'Memory Management Best Practices',
        content:
          '# Memory Optimization\n\n## Node.js\n- Use streams for large data\n- Clear intervals and timeouts\n- Remove event listeners\n- Limit cache size\n\n## Monitoring\n- Track heap usage\n- Monitor GC activity\n- Use profiling tools',
        tags: ['memory', 'performance', 'nodejs'],
        createdBy: 1,
      },
      {
        title: 'Disk Space Monitoring',
        content:
          '# Storage Management\n\n## Monitoring Tools\n- df -h (Linux)\n- du -sh (directory size)\n- ncdu (interactive)\n\n## Cleanup Tasks\n- Rotate logs\n- Remove temp files\n- Archive old data\n- Compress backups\n\n## Alerts\nSet up notifications at 80% capacity.',
        tags: ['devops', 'monitoring', 'maintenance'],
        createdBy: 2,
      },
      {
        title: 'Network Performance Tuning',
        content:
          '# Network Optimization\n\n## Techniques\n- Enable compression\n- Use HTTP/2\n- Minimize redirects\n- Implement CDN\n- Use connection pooling\n\n## Monitoring\n- Latency\n- Bandwidth usage\n- Packet loss\n- DNS resolution time',
        tags: ['network', 'performance', 'optimization'],
        createdBy: 1,
      },
      {
        title: 'Load Balancer Configuration',
        content:
          '# Load Balancing Setup\n\n## Algorithms\n- Round Robin\n- Least Connections\n- IP Hash\n- Weighted distribution\n\n## Health Checks\n- HTTP endpoint monitoring\n- TCP connection tests\n- Custom health scripts\n\n## Session Affinity\nUse sticky sessions when needed.',
        tags: ['load-balancer', 'devops', 'scalability'],
        createdBy: 1,
      },
      {
        title: 'CDN Integration Guide',
        content:
          '# CDN Setup\n\n## Benefits\n- Reduced latency\n- Bandwidth savings\n- DDoS protection\n- Global availability\n\n## Configuration\n- Cache rules\n- Purge strategies\n- Custom domains\n- SSL certificates\n\n## Monitoring\nTrack cache hit ratio.',
        tags: ['cdn', 'performance', 'infrastructure'],
        createdBy: 2,
      },
      {
        title: 'Security Audit Checklist',
        content:
          '# Security Review\n\n## Areas to Check\n- Authentication mechanisms\n- Authorization controls\n- Input validation\n- SQL injection prevention\n- XSS protection\n- CSRF tokens\n- Secure headers\n- Dependency vulnerabilities\n\n## Tools\n- OWASP ZAP\n- Burp Suite\n- npm audit\n- Snyk',
        tags: ['security', 'audit', 'best-practices'],
        createdBy: 1,
      },
      {
        title: 'Git Workflow Best Practices',
        content:
          '# Version Control\n\n## Branching Strategy\n- main: production\n- develop: integration\n- feature/*: new features\n- hotfix/*: urgent fixes\n\n## Commit Messages\n- Use conventional commits\n- Write clear descriptions\n- Reference issue numbers\n\n## Code Review\nRequire approval before merging.',
        tags: ['git', 'workflow', 'best-practices'],
        createdBy: 2,
      },
      {
        title: 'CI/CD Pipeline Setup',
        content:
          '# Continuous Integration\n\n## Pipeline Stages\n1. Build\n2. Test\n3. Security scan\n4. Deploy to staging\n5. Integration tests\n6. Deploy to production\n\n## Tools\n- GitHub Actions\n- GitLab CI\n- Jenkins\n- CircleCI',
        tags: ['ci-cd', 'devops', 'automation'],
        createdBy: 1,
      },
      {
        title: 'Docker Best Practices',
        content:
          '# Container Optimization\n\n## Dockerfile Tips\n- Use multi-stage builds\n- Minimize layers\n- Use .dockerignore\n- Run as non-root user\n- Pin base image versions\n\n## Image Management\n- Tag images properly\n- Scan for vulnerabilities\n- Keep images small',
        tags: ['docker', 'devops', 'containers'],
        createdBy: 1,
      },
      {
        title: 'Kubernetes Deployment Guide',
        content:
          '# K8s Best Practices\n\n## Resources\n- Set resource limits\n- Use namespaces\n- Implement health checks\n- Configure autoscaling\n\n## Security\n- RBAC policies\n- Network policies\n- Secret management\n- Pod security policies',
        tags: ['kubernetes', 'devops', 'orchestration'],
        createdBy: 2,
      },
      {
        title: 'Monitoring and Alerting Setup',
        content:
          '# Observability Stack\n\n## Metrics\n- Prometheus for metrics\n- Grafana for visualization\n- Alert rules\n\n## Logging\n- ELK Stack\n- Centralized logging\n- Log aggregation\n\n## Tracing\n- Jaeger or Zipkin\n- Distributed tracing',
        tags: ['monitoring', 'observability', 'devops'],
        createdBy: 1,
      },
      {
        title: 'Error Handling Patterns',
        content:
          "# Error Management\n\n## Best Practices\n- Use custom error classes\n- Log errors with context\n- Return appropriate status codes\n- Don't expose stack traces\n\n## User Experience\n- Show friendly messages\n- Provide recovery options\n- Include support contact",
        tags: ['error-handling', 'best-practices', 'ux'],
        createdBy: 2,
      },
      {
        title: 'Testing Strategy Guide',
        content:
          '# Test Pyramid\n\n## Levels\n1. Unit tests (70%)\n2. Integration tests (20%)\n3. E2E tests (10%)\n\n## Tools\n- Jest for unit tests\n- Supertest for API tests\n- Playwright for E2E\n\n## Coverage\nAim for 80%+ code coverage.',
        tags: ['testing', 'quality', 'automation'],
        createdBy: 1,
      },
      {
        title: 'Code Review Guidelines',
        content:
          '# Effective Code Review\n\n## What to Check\n- Code style and standards\n- Logic and correctness\n- Test coverage\n- Security issues\n- Performance implications\n- Documentation\n\n## Feedback Tips\n- Be constructive\n- Ask questions\n- Suggest alternatives\n- Praise good work',
        tags: ['code-review', 'best-practices', 'team'],
        createdBy: 1,
      },
      {
        title: 'REST API Design Principles',
        content:
          '# RESTful API Design\n\n## Best Practices\n- Use nouns for resources\n- HTTP methods correctly\n- Versioning strategy\n- Consistent naming\n- Pagination for lists\n- HATEOAS links\n\n## Status Codes\n- 200: Success\n- 201: Created\n- 400: Bad request\n- 401: Unauthorized\n- 404: Not found\n- 500: Server error',
        tags: ['api', 'rest', 'design'],
        createdBy: 2,
      },
      {
        title: 'GraphQL Implementation Guide',
        content:
          '# GraphQL Basics\n\n## Schema Design\n- Define clear types\n- Use interfaces for common fields\n- Implement pagination\n- Add descriptions\n\n## Resolvers\n- Keep them thin\n- Use DataLoader for batching\n- Handle errors properly\n\n## Security\n- Query complexity limits\n- Depth limiting\n- Rate limiting',
        tags: ['graphql', 'api', 'backend'],
        createdBy: 1,
      },
      {
        title: 'Microservices Architecture',
        content:
          '# Microservices Patterns\n\n## Design Principles\n- Single responsibility\n- Loose coupling\n- Independent deployment\n- Decentralized data\n\n## Communication\n- REST APIs\n- Message queues\n- Event-driven\n- Service mesh\n\n## Challenges\n- Distributed tracing\n- Data consistency\n- Testing complexity',
        tags: ['microservices', 'architecture', 'scalability'],
        createdBy: 1,
      },
      {
        title: 'Message Queue Integration',
        content:
          '# Queue Systems\n\n## Use Cases\n- Async processing\n- Decoupling services\n- Load leveling\n- Event broadcasting\n\n## Technologies\n- RabbitMQ\n- Redis Queue\n- AWS SQS\n- Apache Kafka\n\n## Patterns\n- Pub/Sub\n- Work queues\n- Priority queues',
        tags: ['messaging', 'architecture', 'integration'],
        createdBy: 2,
      },
      {
        title: 'Redis Caching Strategies',
        content:
          '# Redis Best Practices\n\n## Use Cases\n- Session storage\n- Full-page caching\n- Query result caching\n- Rate limiting\n- Leaderboards\n\n## Data Structures\n- Strings\n- Lists\n- Sets\n- Sorted Sets\n- Hashes\n\n## Expiration\nSet TTL on all keys.',
        tags: ['redis', 'caching', 'performance'],
        createdBy: 1,
      },
    ];

    await this.kbRepository.save(articles);
  }
}
