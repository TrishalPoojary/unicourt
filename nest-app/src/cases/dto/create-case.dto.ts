import { CaseStatus } from '../enums/case-status.enum';
import { CasePriority } from '../enums/case-priority.enum';

export class CreateCaseDto {
  title: string;
  description: string;
  status?: CaseStatus;
  priority?: CasePriority;
  createdBy: number;
}
