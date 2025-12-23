import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Case, CaseListResponse, CaseStatus, CasePriority } from '../models/case.model';

@Injectable({
  providedIn: 'root',
})
export class CaseService {
  private readonly apiUrl = '/api/cases';

  constructor(private readonly http: HttpClient) {}

  getCases(
    page: number = 1,
    pageSize: number = 10,
    search?: string,
    status?: CaseStatus,
    priority?: CasePriority
  ): Observable<CaseListResponse> {
    let params = new HttpParams().set('page', page.toString()).set('pageSize', pageSize.toString());

    if (search) {
      params = params.set('search', search);
    }

    if (status) {
      params = params.set('status', status);
    }

    if (priority) {
      params = params.set('priority', priority);
    }

    return this.http.get<CaseListResponse>(this.apiUrl, { params });
  }

  getCaseById(id: number): Observable<Case> {
    return this.http.get<Case>(`${this.apiUrl}/${id}`);
  }

  createCase(caseData: {
    title: string;
    description: string;
    status: CaseStatus;
    priority: CasePriority;
  }): Observable<Case> {
    return this.http.post<Case>(this.apiUrl, caseData);
  }

  updateCase(
    id: number,
    caseData: {
      title: string;
      description: string;
      status: CaseStatus;
      priority: CasePriority;
    }
  ): Observable<Case> {
    return this.http.put<Case>(`${this.apiUrl}/${id}`, caseData);
  }
}
