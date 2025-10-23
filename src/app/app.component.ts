import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './services/auth.service';
import { User } from './models/user.model';

@Component({
  selector: 'app-root',
  template: `
    <div class="app-container">
      <!-- Navigation -->
      <nav class="navbar navbar-expand-lg navbar-dark bg-dark fixed-top" *ngIf="currentUser">
        <div class="container-fluid">
          <a class="navbar-brand" href="/dashboard">
            <i class="fas fa-store"></i> E-Commerce Dashboard
          </a>
          
          <button class="navbar-toggler" type="button" data-toggle="collapse" data-target="#navbarNav">
            <span class="navbar-toggler-icon"></span>
          </button>
          
          <div class="collapse navbar-collapse" id="navbarNav">
            <ul class="navbar-nav mr-auto">
              <li class="nav-item">
                <a class="nav-link" routerLink="/dashboard" routerLinkActive="active">
                  <i class="fas fa-tachometer-alt"></i> Dashboard
                </a>
              </li>
              <li class="nav-item">
                <a class="nav-link" routerLink="/products" routerLinkActive="active">
                  <i class="fas fa-box"></i> Products
                </a>
              </li>
              <li class="nav-item">
                <a class="nav-link" routerLink="/orders" routerLinkActive="active">
                  <i class="fas fa-shopping-cart"></i> Orders
                </a>
              </li>
              <li class="nav-item dropdown">
                <a class="nav-link dropdown-toggle" href="#" data-toggle="dropdown">
                  <i class="fas fa-chart-bar"></i> Reports
                </a>
                <div class="dropdown-menu">
                  <a class="dropdown-item" href="#"><i class="fas fa-chart-line"></i> Sales Report</a>
                  <a class="dropdown-item" href="#"><i class="fas fa-chart-pie"></i> Inventory Report</a>
                  <a class="dropdown-item" href="#"><i class="fas fa-users"></i> Customer Report</a>
                </div>
              </li>
            </ul>
            
            <ul class="navbar-nav">
              <li class="nav-item dropdown">
                <a class="nav-link dropdown-toggle" href="#" data-toggle="dropdown">
                  <img [src]="currentUser.avatar || 'assets/images/default-avatar.png'" 
                       class="user-avatar" [alt]="currentUser.firstName">
                  {{ currentUser.firstName }} {{ currentUser.lastName }}
                </a>
                <div class="dropdown-menu dropdown-menu-right">
                  <div class="dropdown-header">
                    <strong>{{ currentUser.firstName }} {{ currentUser.lastName }}</strong><br>
                    <small class="text-muted">{{ currentUser.role | titlecase }}</small>
                  </div>
                  <div class="dropdown-divider"></div>
                  <a class="dropdown-item" href="#">
                    <i class="fas fa-user"></i> Profile Settings
                  </a>
                  <a class="dropdown-item" href="#">
                    <i class="fas fa-cog"></i> Account Settings
                  </a>
                  <div class="dropdown-divider"></div>
                  <a class="dropdown-item" href="#" (click)="logout()">
                    <i class="fas fa-sign-out-alt"></i> Logout
                  </a>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      <!-- Main Content -->
      <main class="main-content" [class.with-nav]="currentUser">
        <router-outlet></router-outlet>
      </main>

      <!-- Footer -->
      <footer class="footer" *ngIf="currentUser">
        <div class="container-fluid">
          <div class="row">
            <div class="col-md-6">
              <span class="text-muted">© 2023 E-Commerce Dashboard. All rights reserved.</span>
            </div>
            <div class="col-md-6 text-right">
              <span class="text-muted">Version {{ version }} | Last updated: {{ lastUpdated | date:'short' }}</span>
            </div>
          </div>
        </div>
      </footer>

      <!-- Loading Overlay -->
      <div class="loading-overlay" *ngIf="isLoading">
        <div class="loading-content">
          <div class="spinner-border text-primary" role="status">
            <span class="sr-only">Loading...</span>
          </div>
          <p class="mt-3">Processing...</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .app-container {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
    .navbar-brand {
      font-weight: bold;
    }
    .user-avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      margin-right: 8px;
      object-fit: cover;
    }
    .main-content {
      flex: 1;
      background-color: #f8f9fa;
    }
    .main-content.with-nav {
      margin-top: 56px;
      padding-bottom: 60px;
    }
    .footer {
      background-color: #343a40;
      color: #6c757d;
      padding: 15px 0;
      margin-top: auto;
    }
    .loading-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(0,0,0,0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9999;
    }
    .loading-content {
      background: white;
      padding: 2rem;
      border-radius: 8px;
      text-align: center;
    }
    .nav-link.active {
      background-color: rgba(255,255,255,0.1) !important;
      border-radius: 4px;
    }
  `]
})
export class AppComponent implements OnInit {
  title = 'E-Commerce Dashboard';
  currentUser: User | null = null;
  isLoading = false;
  version = '1.2.4';
  lastUpdated = new Date();

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      if (!user && this.router.url !== '/login') {
        this.router.navigate(['/login']);
      }
    });
  }

  logout(): void {
    if (confirm('Are you sure you want to logout?')) {
      this.authService.logout();
      this.router.navigate(['/login']);
    }
  }
}