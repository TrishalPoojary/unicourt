import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { KnowledgeBase, KbListResponse, LinkKbCaseRequest } from '../models/kb.model';

@Injectable({
  providedIn: 'root',
})
export class KbService {
  private readonly apiUrl = '/api/knowledge-base';

  constructor(private readonly http: HttpClient) {}

  getKbArticles(
    page: number = 1,
    pageSize: number = 10,
    search?: string,
    tags?: string
  ): Observable<KbListResponse> {
    let params = new HttpParams().set('page', page.toString()).set('pageSize', pageSize.toString());

    if (search) {
      params = params.set('search', search);
    }

    if (tags) {
      params = params.set('tags', tags);
    }

    return this.http.get<KbListResponse>(this.apiUrl, { params });
  }

  getKbById(id: string): Observable<KnowledgeBase> {
    return this.http.get<KnowledgeBase>(`${this.apiUrl}/${id}`);
  }

  linkToCase(request: LinkKbCaseRequest): Observable<unknown> {
    return this.http.post(`${this.apiUrl}/link-to-case`, request);
  }

  getLinkedKbForCase(caseId: number): Observable<KnowledgeBase[]> {
    return this.http.get<KnowledgeBase[]>(`${this.apiUrl}/case/${caseId}`);
  }

  createKb(kbData: { title: string; content: string; tags: string[] }): Observable<KnowledgeBase> {
    return this.http.post<KnowledgeBase>(this.apiUrl, kbData);
  }
}
