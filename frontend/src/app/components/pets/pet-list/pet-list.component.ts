import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { PetService, Pet } from '../../../services/pet.service';

@Component({
  selector: 'app-pet-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="container">
      <h1>Available Pets</h1>
      
      <div class="filters card">
        <div class="filter-group">
          <label>Pet Type:</label>
          <select [(ngModel)]="filters.pet_type" (change)="loadPets()">
            <option value="">All</option>
            <option value="dog">Dog</option>
            <option value="cat">Cat</option>
            <option value="bird">Bird</option>
            <option value="rabbit">Rabbit</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div class="filter-group">
          <label>Status:</label>
          <select [(ngModel)]="filters.status" (change)="loadPets()">
            <option value="">All</option>
            <option value="available">Available</option>
            <option value="adopted">Adopted</option>
            <option value="pending">Pending</option>
          </select>
        </div>
        <div class="filter-group">
          <label>Search:</label>
          <input type="text" [(ngModel)]="filters.search" (keyup.enter)="loadPets()" placeholder="Search by name, breed...">
        </div>
        <button class="btn btn-primary" (click)="loadPets()">Filter</button>
      </div>

      <div *ngIf="loading" class="loading">
        <div class="spinner"></div>
        <p>Loading pets...</p>
      </div>

      <div *ngIf="!loading && pets.length === 0" class="alert alert-info">
        No pets found. Try adjusting your filters.
      </div>

      <div class="grid" *ngIf="!loading">
        <div class="card pet-card" *ngFor="let pet of pets">
          <img [src]="pet.image || '/assets/default-pet.jpg'" [alt]="pet.name" class="pet-image">
          <h3>{{ pet.name }}</h3>
          <p><strong>Type:</strong> {{ pet.pet_type }}</p>
          <p><strong>Breed:</strong> {{ pet.breed || 'Unknown' }}</p>
          <p><strong>Age:</strong> {{ pet.age }} years</p>
          <p><strong>Location:</strong> {{ pet.location }}</p>
          <p><strong>Status:</strong> <span [class]="'status-' + pet.status">{{ pet.status }}</span></p>
          <a [routerLink]="['/pets', pet.id]" class="btn btn-primary">View Details</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .filters {
      display: flex;
      gap: 15px;
      flex-wrap: wrap;
      align-items: flex-end;
      margin-bottom: 30px;
    }
    .filter-group {
      flex: 1;
      min-width: 150px;
    }
    .pet-card {
      text-align: center;
    }
    .pet-image {
      width: 100%;
      height: 200px;
      object-fit: cover;
      border-radius: 5px;
      margin-bottom: 15px;
    }
    .status-available { color: #4CAF50; font-weight: bold; }
    .status-adopted { color: #f44336; font-weight: bold; }
    .status-pending { color: #ff9800; font-weight: bold; }
  `]
})
export class PetListComponent implements OnInit {
  pets: Pet[] = [];
  loading = false;
  filters = {
    pet_type: '',
    status: '',
    search: ''
  };

  constructor(private petService: PetService) {}

  ngOnInit(): void {
    this.loadPets();
  }

  loadPets(): void {
    this.loading = true;
    this.petService.getPets(this.filters).subscribe({
      next: (response) => {
        this.pets = response.results;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading pets:', err);
        this.loading = false;
      }
    });
  }
}

