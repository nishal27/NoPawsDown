import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AdoptionService, Adoption } from '../../../services/adoption.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-adoption-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="container">
      <h1>My Adoption Applications</h1>

      <div *ngIf="loading" class="loading">
        <div class="spinner"></div>
      </div>

      <div *ngIf="!loading && adoptions.length === 0" class="alert alert-info">
        You haven't applied for any adoptions yet.
      </div>

      <div *ngIf="!loading" class="adoptions-list">
        <div class="card adoption-card" *ngFor="let adoption of adoptions">
          <div class="adoption-header">
            <h3>{{ adoption.pet_details?.name || 'Pet' }}</h3>
            <span [class]="'status-badge status-' + adoption.status">{{ adoption.status }}</span>
          </div>
          <div class="adoption-info">
            <p><strong>Pet Type:</strong> {{ adoption.pet_details?.pet_type }}</p>
            <p><strong>Application Date:</strong> {{ adoption.application_date | date }}</p>
            <p *ngIf="adoption.approval_date"><strong>Approval Date:</strong> {{ adoption.approval_date | date }}</p>
            <p *ngIf="adoption.reviewed_by_username"><strong>Reviewed By:</strong> {{ adoption.reviewed_by_username }}</p>
            <p *ngIf="adoption.notes"><strong>Notes:</strong> {{ adoption.notes }}</p>
          </div>
          <a [routerLink]="['/pets', adoption.pet]" class="btn btn-secondary">View Pet</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .adoptions-list {
      margin-top: 20px;
    }
    .adoption-card {
      margin-bottom: 20px;
    }
    .adoption-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 15px;
    }
    .status-badge {
      padding: 5px 15px;
      border-radius: 20px;
      font-weight: bold;
      text-transform: capitalize;
    }
    .status-pending { background-color: #fff3cd; color: #856404; }
    .status-approved { background-color: #d4edda; color: #155724; }
    .status-rejected { background-color: #f8d7da; color: #721c24; }
    .status-completed { background-color: #d1ecf1; color: #0c5460; }
    .adoption-info p {
      margin: 8px 0;
    }
  `]
})
export class AdoptionListComponent implements OnInit {
  adoptions: Adoption[] = [];
  loading = false;

  constructor(
    private adoptionService: AdoptionService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadAdoptions();
  }

  loadAdoptions(): void {
    this.loading = true;
    this.adoptionService.getAdoptions().subscribe({
      next: (response) => {
        this.adoptions = response.results;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading adoptions:', err);
        this.loading = false;
      }
    });
  }
}

