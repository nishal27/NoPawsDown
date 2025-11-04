import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="navbar">
      <div class="container">
        <div class="nav-content">
          <a routerLink="/" class="logo">
            <h1>🐾 No Paws Down</h1>
          </a>
          <div class="nav-links">
            <a routerLink="/pets" routerLinkActive="active">Pets</a>
            <a *ngIf="isAuthenticated()" routerLink="/adoptions" routerLinkActive="active">My Adoptions</a>
            <a *ngIf="isAuthenticated()" routerLink="/donate" routerLinkActive="active">Donate</a>
            <a *ngIf="isAuthenticated()" routerLink="/classify" routerLinkActive="active">Classify Pet</a>
            <a *ngIf="isAuthenticated()" routerLink="/profile" routerLinkActive="active">Profile</a>
            <a *ngIf="!isAuthenticated()" routerLink="/login" routerLinkActive="active">Login</a>
            <a *ngIf="!isAuthenticated()" routerLink="/register" routerLinkActive="active">Register</a>
            <button *ngIf="isAuthenticated()" (click)="logout()" class="btn btn-danger">Logout</button>
          </div>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      background-color: #4CAF50;
      color: white;
      padding: 15px 0;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .nav-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .logo h1 {
      margin: 0;
      font-size: 24px;
    }
    .nav-links {
      display: flex;
      gap: 20px;
      align-items: center;
    }
    .nav-links a {
      color: white;
      text-decoration: none;
      padding: 8px 15px;
      border-radius: 5px;
      transition: background-color 0.3s;
    }
    .nav-links a:hover,
    .nav-links a.active {
      background-color: rgba(255,255,255,0.2);
    }
    .nav-links button {
      margin-left: 10px;
    }
  `]
})
export class NavbarComponent {
  constructor(public authService: AuthService) {}

  isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }

  logout(): void {
    this.authService.logout();
    window.location.href = '/';
  }
}

