import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CaseService } from '../services/case.service';
import { CaseStatus, CasePriority } from '../models/case.model';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-case-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './case-create.component.html',
  styleUrls: ['./case-create.component.scss'],
})
export class CaseCreateComponent implements OnInit {
  caseForm!: FormGroup;
  isSubmitting = false;
  errorMessage = '';
  successMessage = '';

  readonly statusOptions = Object.values(CaseStatus);
  readonly priorityOptions = Object.values(CasePriority);

  constructor(
    private readonly fb: FormBuilder,
    private readonly caseService: CaseService,
    private readonly authService: AuthService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  private initializeForm(): void {
    this.caseForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      status: [CaseStatus.OPEN, Validators.required],
      priority: [CasePriority.MEDIUM, Validators.required],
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

    this.caseService.createCase(caseData).subscribe({
      next: () => {
        this.successMessage = 'Case created successfully!';
        this.isSubmitting = false;
        setTimeout(() => {
          this.router.navigate(['/case']);
        }, 1500);
      },
      error: (error: Error) => {
        this.errorMessage = error.message || 'Failed to create case';
        this.isSubmitting = false;
      },
    });
  }

  onCancel(): void {
    this.router.navigate(['/case']);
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
