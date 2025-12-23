import { CaseStatus } from '../enums/case-status.enum';
import { CasePriority } from '../enums/case-priority.enum';

export class QueryCaseDto {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: CaseStatus;
  priority?: CasePriority;
}
