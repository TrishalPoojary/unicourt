import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
  FormsModule,
} from '@angular/forms';
import { Router } from '@angular/router';
import { KbService } from '../services/kb.service';

@Component({
  selector: 'app-kb-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './kb-create.component.html',
  styleUrls: ['./kb-create.component.scss'],
})
export class KbCreateComponent implements OnInit {
  kbForm!: FormGroup;
  isSubmitting = false;
  errorMessage = '';
  successMessage = '';
  tagInput = '';
  tags: string[] = [];

  constructor(
    private readonly fb: FormBuilder,
    private readonly kbService: KbService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  private initializeForm(): void {
    this.kbForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      content: ['', [Validators.required, Validators.minLength(10)]],
    });
  }

  addTag(): void {
    const tag = this.tagInput.trim();
    if (tag && !this.tags.includes(tag)) {
      this.tags.push(tag);
      this.tagInput = '';
    }
  }

  removeTag(index: number): void {
    this.tags.splice(index, 1);
  }

  onTagInputKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.addTag();
    }
  }

  onSubmit(): void {
    if (this.kbForm.invalid) {
      this.kbForm.markAllAsTouched();
      return;
    }

    if (this.tags.length === 0) {
      this.errorMessage = 'Please add at least one tag';
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    const kbData = {
      ...this.kbForm.value,
      tags: this.tags,
    };

    this.kbService.createKb(kbData).subscribe({
      next: () => {
        this.successMessage = 'Knowledge Base article created successfully!';
        this.isSubmitting = false;
        setTimeout(() => {
          this.router.navigate(['/knowledge-base']);
        }, 1500);
      },
      error: (error: Error) => {
        this.errorMessage = error.message || 'Failed to create KB article';
        this.isSubmitting = false;
      },
    });
  }

  onCancel(): void {
    this.router.navigate(['/knowledge-base']);
  }

  get title() {
    return this.kbForm.get('title');
  }

  get content() {
    return this.kbForm.get('content');
  }
}
