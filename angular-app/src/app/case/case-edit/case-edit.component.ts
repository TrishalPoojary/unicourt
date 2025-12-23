import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { CaseService } from '../services/case.service';
import { CaseStatus, CasePriority } from '../models/case.model';

@Component({
  selector: 'app-case-edit',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './case-edit.component.html',
  styleUrls: ['./case-edit.component.scss'],
})
export class CaseEditComponent implements OnInit {
  caseForm!: FormGroup;
  caseId!: number;
  isSubmitting = false;
  isLoading = true;
  errorMessage = '';
  successMessage = '';

  readonly statusOptions = Object.values(CaseStatus);
  readonly priorityOptions = Object.values(CasePriority);

  constructor(
    private readonly fb: FormBuilder,
    private readonly caseService: CaseService,
    private readonly router: Router,
    private readonly route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.caseId = Number(this.route.snapshot.paramMap.get('id'));
    this.initializeForm();
    this.loadCase();
  }

  private initializeForm(): void {
    this.caseForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      status: [CaseStatus.OPEN, Validators.required],
      priority: [CasePriority.MEDIUM, Validators.required],
    });
  }

  private loadCase(): void {
    this.caseService.getCaseById(this.caseId).subscribe({
      next: (caseData) => {
        this.caseForm.patchValue({
          title: caseData.title,
          description: caseData.description,
          status: caseData.status,
          priority: caseData.priority,
        });
        this.isLoading = false;
      },
      error: (error: Error) => {
        this.errorMessage = error.message || 'Failed to load case';
        this.isLoading = false;
      },
    });
  }

  onSubmit(): void {
    if (this.caseForm.invalid) {
      this.caseForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    const caseData = this.caseForm.value;

    this.caseService.updateCase(this.caseId, caseData).subscribe({
      next: () => {
        this.successMessage = 'Case updated successfully!';
        this.isSubmitting = false;
        setTimeout(() => {
          this.router.navigate(['/case', this.caseId]);
        }, 1500);
      },
      error: (error: Error) => {
        this.errorMessage = error.message || 'Failed to update case';
        this.isSubmitting = false;
      },
    });
  }

  onCancel(): void {
    this.router.navigate(['/case', this.caseId]);
  }

  get title() {
    return this.caseForm.get('title');
  }

  get description() {
    return this.caseForm.get('description');
  }

  get status() {
    return this.caseForm.get('status');
  }

  get priority() {
    return this.caseForm.get('priority');
  }
}
