import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CaseService } from '../services/case.service';
import { Case, CaseStatus, CasePriority } from '../models/case.model';
import { PaginationComponent } from '../../shared/components/pagination/pagination.component';
import { finalize } from 'rxjs';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-case-list',
  standalone: true,
  imports: [CommonModule, FormsModule, PaginationComponent],
  templateUrl: './case-list.component.html',
  styleUrls: ['./case-list.component.scss'],
})
export class CaseListComponent implements OnInit {
  cases: Case[] = [];
  total = 0;
  page = 1;
  pageSize = 100;
  search = '';
  selectedStatus: CaseStatus | '' = '';
  selectedPriority: CasePriority | '' = '';
  isLoading = false;

  readonly statusOptions = Object.values(CaseStatus);
  readonly priorityOptions = Object.values(CasePriority);

  constructor(
    private readonly caseService: CaseService,
    private readonly router: Router,
    private readonly authService: AuthService,
    private readonly cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadCases();
  }

  loadCases(): void {
    console.log('loadCases: Setting isLoading to true');
    this.isLoading = true;
    const status = this.selectedStatus || undefined;
    const priority = this.selectedPriority || undefined;

    this.caseService
      .getCases(this.page, this.pageSize, this.search, status, priority)
      .pipe(
        finalize(() => {
          console.log('loadCases: finalize() called, setting isLoading to false');
          this.isLoading = false;
          this.cd.detectChanges();
        })
      )
      .subscribe({
        next: (response) => {
          console.log('loadCases: Success - received data:', response);
          this.cases = response.data;
          this.total = response.total;
        },
        error: (error: Error) => {
          console.error('loadCases: Error fetching cases:', error);
        },
      });
  }

  onSearch(): void {
    this.page = 1;
    this.loadCases();
  }

  onStatusChange(): void {
    this.page = 1;
    this.loadCases();
  }

  onPriorityChange(): void {
    this.page = 1;
    this.loadCases();
  }

  onPageChange(newPage: number): void {
    this.page = newPage;
    this.loadCases();
  }

  viewDetails(caseId: number): void {
    this.router.navigate(['/case', caseId]);
  }

  createCase(): void {
    this.router.navigate(['/case/create']);
  }

  getStatusClass(status: CaseStatus): string {
    switch (status) {
      case CaseStatus.OPEN:
        return 'badge bg-primary';
      case CaseStatus.IN_PROGRESS:
        return 'badge bg-warning';
      case CaseStatus.CLOSED:
        return 'badge bg-success';
      default:
        return 'badge bg-secondary';
    }
  }

  getPriorityClass(priority: CasePriority): string {
    switch (priority) {
      case CasePriority.HIGH:
        return 'badge bg-danger';
      case CasePriority.MEDIUM:
        return 'badge bg-warning';
      case CasePriority.LOW:
        return 'badge bg-info';
      default:
        return 'badge bg-secondary';
    }
  }

  canEditCase(caseItem: Case): boolean {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) {
      return false;
    }

    console.log(this.authService.isAdmin(), 'isAdmin');

    return this.authService.isAdmin() || caseItem.createdBy === currentUser.id;
  }

  editCase(caseId: number): void {
    this.router.navigate(['/case', caseId, 'edit']);
  }
}
