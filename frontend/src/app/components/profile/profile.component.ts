import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { AuthService, User } from '../../services/auth.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container">
      <div class="profile-card">
        <h1>My Profile</h1>

        <div *ngIf="loading" class="loading">
          <div class="spinner"></div>
        </div>

        <form *ngIf="!loading && user" (ngSubmit)="updateProfile()">
          <div class="form-group">
            <label>Username</label>
            <input type="text" [value]="user.username" disabled>
          </div>
          <div class="form-group">
            <label>Email</label>
            <input type="email" [(ngModel)]="user.email" name="email">
          </div>
          <div class="form-group">
            <label>Phone</label>
            <input type="tel" [(ngModel)]="user.phone" name="phone">
          </div>
          <div class="form-group">
            <label>Address</label>
            <textarea [(ngModel)]="user.address" name="address"></textarea>
          </div>
          <div class="form-group">
            <label>First Name</label>
            <input type="text" [(ngModel)]="user.first_name" name="first_name">
          </div>
          <div class="form-group">
            <label>Last Name</label>
            <input type="text" [(ngModel)]="user.last_name" name="last_name">
          </div>
          <div class="form-group">
            <label>Role</label>
            <input type="text" [value]="user.role" disabled>
          </div>
          <div *ngIf="message" class="alert" [ngClass]="messageType">{{ message }}</div>
          <button type="submit" class="btn btn-primary" [disabled]="updating">
            {{ updating ? 'Updating...' : 'Update Profile' }}
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .profile-card {
      max-width: 600px;
      margin: 50px auto;
    }
  `]
})
export class ProfileComponent implements OnInit {
  user: User | null = null;
  loading = false;
  updating = false;
  message = '';
  messageType = 'alert-info';

  constructor(
    private authService: AuthService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.loading = true;
    this.http.get<User>(`${environment.apiUrl}/users/profile/`).subscribe({
      next: (user) => {
        this.user = user;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading profile:', err);
        this.loading = false;
      }
    });
  }

  updateProfile(): void {
    if (!this.user) return;

    this.updating = true;
    this.message = '';

    this.http.patch(`${environment.apiUrl}/users/update_profile/`, this.user).subscribe({
      next: () => {
        this.message = 'Profile updated successfully!';
        this.messageType = 'alert-success';
        this.updating = false;
        this.authService.currentUser$.subscribe(user => {
          if (user) {
            this.user = { ...user, ...this.user };
          }
        });
      },
      error: (err) => {
        this.message = err.error?.error || 'Failed to update profile';
        this.messageType = 'alert-error';
        this.updating = false;
      }
    });
  }
}

