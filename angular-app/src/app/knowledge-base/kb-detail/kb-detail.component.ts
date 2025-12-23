import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { KbService } from '../services/kb.service';
import { KnowledgeBase } from '../models/kb.model';

@Component({
  selector: 'app-kb-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './kb-detail.component.html',
  styleUrls: ['./kb-detail.component.scss'],
})
export class KbDetailComponent implements OnInit {
  kb: KnowledgeBase | null = null;
  isLoading = true;
  errorMessage = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly kbService: KbService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadKb(id);
    }
  }

  loadKb(id: string): void {
    this.kbService.getKbById(id).subscribe({
      next: (kb) => {
        this.kb = kb;
        this.isLoading = false;
      },
      error: (error: Error) => {
        this.errorMessage = error.message || 'Failed to load article';
        this.isLoading = false;
      },
    });
  }

  goBack(): void {
    this.router.navigate(['/knowledge-base']);
  }
}
