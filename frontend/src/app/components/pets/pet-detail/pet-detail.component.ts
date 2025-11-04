import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { PetService, Pet } from '../../../services/pet.service';
import { AdoptionService } from '../../../services/adoption.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-pet-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="container">
      <div *ngIf="loading" class="loading">
        <div class="spinner"></div>
      </div>

      <div *ngIf="!loading && pet" class="pet-detail">
        <div class="pet-main">
          <img [src]="pet.image || '/assets/default-pet.jpg'" [alt]="pet.name" class="pet-large-image">
          <div class="pet-info">
            <h1>{{ pet.name }}</h1>
            <div class="pet-meta">
              <p><strong>Type:</strong> {{ pet.pet_type }}</p>
              <p><strong>Breed:</strong> {{ pet.breed || 'Unknown' }}</p>
              <p><strong>Age:</strong> {{ pet.age }} years</p>
              <p><strong>Gender:</strong> {{ pet.gender }}</p>
              <p><strong>Location:</strong> {{ pet.location }}</p>
              <p><strong>Status:</strong> <span [class]="'status-' + pet.status">{{ pet.status }}</span></p>
            </div>
            <div class="pet-description">
              <h3>Description</h3>
              <p>{{ pet.description }}</p>
            </div>
            <div *ngIf="pet.classification_result" class="classification-info">
              <h3>AI Classification</h3>
              <p><strong>Predicted Type:</strong> {{ pet.classification_result.predicted_type }}</p>
              <p><strong>Confidence:</strong> {{ (pet.classification_result.confidence * 100).toFixed(0) }}%</p>
            </div>
            <div class="actions" *ngIf="isAuthenticated()">
              <button 
                *ngIf="pet.status === 'available'" 
                (click)="applyForAdoption()" 
                class="btn btn-primary"
                [disabled]="adopting">
                {{ adopting ? 'Applying...' : 'Apply for Adoption' }}
              </button>
              <div *ngIf="adoptionMessage" class="alert" [ngClass]="adoptionMessageType">
                {{ adoptionMessage }}
              </div>
            </div>
            <div *ngIf="!isAuthenticated()" class="alert alert-info">
              <a routerLink="/login">Login</a> to apply for adoption
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .pet-detail {
      margin-top: 20px;
    }
    .pet-main {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 30px;
    }
    .pet-large-image {
      width: 100%;
      border-radius: 10px;
      box-shadow: 0 4px 8px rgba(0,0,0,0.1);
    }
    .pet-info h1 {
      color: #4CAF50;
      margin-bottom: 20px;
    }
    .pet-meta p {
      margin: 10px 0;
    }
    .pet-description {
      margin-top: 20px;
      padding: 15px;
      background-color: #f9f9f9;
      border-radius: 5px;
    }
    .classification-info {
      margin-top: 20px;
      padding: 15px;
      background-color: #e8f5e9;
      border-radius: 5px;
    }
    .actions {
      margin-top: 30px;
    }
    @media (max-width: 768px) {
      .pet-main {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class PetDetailComponent implements OnInit {
  pet: Pet | null = null;
  loading = false;
  adopting = false;
  adoptionMessage = '';
  adoptionMessageType = 'alert-info';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private petService: PetService,
    private adoptionService: AdoptionService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadPet(parseInt(id));
    }
  }

  loadPet(id: number): void {
    this.loading = true;
    this.petService.getPet(id).subscribe({
      next: (pet) => {
        this.pet = pet;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading pet:', err);
        this.loading = false;
      }
    });
  }

  isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }

  applyForAdoption(): void {
    if (!this.pet) return;

    this.adopting = true;
    this.adoptionMessage = '';

    this.adoptionService.createAdoption(this.pet.id).subscribe({
      next: () => {
        this.adoptionMessage = 'Adoption application submitted successfully!';
        this.adoptionMessageType = 'alert-success';
        this.adopting = false;
        if (this.pet) {
          this.pet.status = 'pending';
        }
      },
      error: (err) => {
        this.adoptionMessage = err.error?.error || 'Failed to submit adoption application';
        this.adoptionMessageType = 'alert-error';
        this.adopting = false;
      }
    });
  }
}

