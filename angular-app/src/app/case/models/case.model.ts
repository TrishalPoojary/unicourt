export enum CaseStatus {
  OPEN = 'Open',
  IN_PROGRESS = 'In Progress',
  CLOSED = 'Closed',
}

export enum CasePriority {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
}

export interface Case {
  id: number;
  title: string;
  description: string;
  status: CaseStatus;
  priority: CasePriority;
  createdBy: number;
  creator?: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  };
  createdAt: string;
}

export interface CaseListResponse {
  data: Case[];
  total: number;
  page: number;
  pageSize: number;
}
