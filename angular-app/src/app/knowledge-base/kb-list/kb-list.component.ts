import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { KbService } from '../services/kb.service';
import { KnowledgeBase } from '../models/kb.model';
import { PaginationComponent } from '../../shared/components/pagination/pagination.component';
import { CaseService } from '../../case/services/case.service';
import { Case } from '../../case/models/case.model';

@Component({
  selector: 'app-kb-list',
  standalone: true,
  imports: [CommonModule, FormsModule, PaginationComponent],
  templateUrl: './kb-list.component.html',
  styleUrls: ['./kb-list.component.scss'],
})
export class KbListComponent implements OnInit {
  kbArticles: KnowledgeBase[] = [];
  total = 0;
  page = 1;
  pageSize = 10;
  search = '';
  tagsFilter = '';
  isLoading = false;

  selectedKbIds: Set<string> = new Set();
  cases: Case[] = [];
  selectedCaseId: number | null = null;
  isLinking = false;
  linkingSuccess = false;

  constructor(
    private readonly kbService: KbService,
    private readonly caseService: CaseService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.loadKbArticles();
    this.loadCases();
  }

  loadKbArticles(): void {
    this.isLoading = true;
    this.kbService
      .getKbArticles(this.page, this.pageSize, this.search, this.tagsFilter)
      .pipe(
        finalize(() => {
          this.isLoading = false;
        })
      )
      .subscribe({
        next: (response) => {
          this.kbArticles = response.data;
          this.total = response.total;
        },
        error: (error) => {
          console.error('Error loading KB articles:', error);
        },
      });
  }

  loadCases(): void {
    this.caseService.getCases(1, 100).subscribe({
      next: (response) => {
        this.cases = response.data;
      },
    });
  }

  onSearch(): void {
    this.page = 1;
    this.loadKbArticles();
  }

  onPageChange(newPage: number): void {
    this.page = newPage;
    this.loadKbArticles();
  }

  toggleSelection(kbId: string): void {
    if (this.selectedKbIds.has(kbId)) {
      this.selectedKbIds.delete(kbId);
    } else {
      this.selectedKbIds.add(kbId);
    }
  }

  isSelected(kbId: string): boolean {
    return this.selectedKbIds.has(kbId);
  }

  linkToCase(): void {
    if (!this.selectedCaseId || this.selectedKbIds.size === 0) {
      return;
    }

    this.isLinking = true;
    const kbIds = Array.from(this.selectedKbIds);

    this.kbService.linkToCase({ caseId: this.selectedCaseId, kbIds }).subscribe({
      next: () => {
        this.isLinking = false;
        this.linkingSuccess = true;
        this.selectedKbIds.clear();
        this.selectedCaseId = null;
        setTimeout(() => {
          this.linkingSuccess = false;
        }, 3000);
      },
      error: () => {
        this.isLinking = false;
      },
    });
  }

  viewDetails(kbId: string): void {
    this.router.navigate(['/knowledge-base', kbId]);
  }

  createArticle(): void {
    this.router.navigate(['/knowledge-base/create']);
  }

  get hasSelectedKb(): boolean {
    return this.selectedKbIds.size > 0;
  }
}
