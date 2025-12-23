export interface KnowledgeBase {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdBy: number;
  creator?: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface KbListResponse {
  data: KnowledgeBase[];
  total: number;
  page: number;
  pageSize: number;
}

export interface LinkKbCaseRequest {
  caseId: number;
  kbIds: string[];
}
