import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { CaseService } from '../services/case.service';
import { Case, CaseStatus, CasePriority } from '../models/case.model';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-case-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './case-detail.component.html',
  styleUrls: ['./case-detail.component.scss'],
})
export class CaseDetailComponent implements OnInit {
  case: Case | null = null;
  isLoading = true;
  errorMessage = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly caseService: CaseService,
    private readonly authService: AuthService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadCase(+id);
    }
  }

  loadCase(id: number): void {
    this.caseService.getCaseById(id).subscribe({
      next: (caseData) => {
        this.case = caseData;
        this.isLoading = false;
      },
      error: (error: Error) => {
        this.errorMessage = error.message || 'Failed to load case details';
        this.isLoading = false;
      },
    });
  }

  goBack(): void {
    this.router.navigate(['/case']);
  }

  editCase(): void {
    if (this.case) {
      this.router.navigate(['/case', this.case.id, 'edit']);
    }
  }

  canEdit(): boolean {
    if (!this.case) {
      return false;
    }

    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) {
      return false;
    }

    return this.authService.isAdmin() || this.case.createdBy === currentUser.id;
  }

  getStatusClass(status: CaseStatus) {}
}
