import { Component, OnInit } from '@angular/core';
import { OrderService } from '../services/order.service';
import { ProductService } from '../services/product.service';
import { OrderStats } from '../models/order.model';
import { Product } from '../models/product.model';

@Component({
  selector: 'app-dashboard',
  template: `
    <div class="dashboard-container">
      <div class="row mb-4">
        <div class="col-12">
          <h2><i class="fas fa-tachometer-alt"></i> Dashboard Overview</h2>
          <p class="text-muted">Welcome back! Here's what's happening with your store today.</p>
        </div>
      </div>

      <!-- Stats Cards -->
      <div class="row mb-4">
        <div class="col-md-3 mb-3">
          <div class="card stat-card bg-primary text-white">
            <div class="card-body">
              <div class="d-flex justify-content-between">
                <div>
                  <h4>{{ orderStats?.totalOrders || 0 }}</h4>
                  <p class="mb-0">Total Orders</p>
                </div>
                <div class="stat-icon">
                  <i class="fas fa-shopping-cart fa-2x"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="col-md-3 mb-3">
          <div class="card stat-card bg-success text-white">
            <div class="card-body">
              <div class="d-flex justify-content-between">
                <div>
                  <h4>\${{ (orderStats?.totalRevenue || 0) | number:'1.2-2' }}</h4>
                  <p class="mb-0">Total Revenue</p>
                </div>
                <div class="stat-icon">
                  <i class="fas fa-dollar-sign fa-2x"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="col-md-3 mb-3">
          <div class="card stat-card bg-warning text-white">
            <div class="card-body">
              <div class="d-flex justify-content-between">
                <div>
                  <h4>{{ orderStats?.pendingOrders || 0 }}</h4>
                  <p class="mb-0">Pending Orders</p>
                </div>
                <div class="stat-icon">
                  <i class="fas fa-clock fa-2x"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="col-md-3 mb-3">
          <div class="card stat-card bg-info text-white">
            <div class="card-body">
              <div class="d-flex justify-content-between">
                <div>
                  <h4>{{ products?.length || 0 }}</h4>
                  <p class="mb-0">Total Products</p>
                </div>
                <div class="stat-icon">
                  <i class="fas fa-box fa-2x"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Charts and Recent Activity -->
      <div class="row">
        <div class="col-md-8 mb-4">
          <div class="card">
            <div class="card-header">
              <h5><i class="fas fa-chart-line"></i> Sales Overview</h5>
            </div>
            <div class="card-body">
              <canvas id="salesChart" width="400" height="200"></canvas>
            </div>
          </div>
        </div>

        <div class="col-md-4 mb-4">
          <div class="card">
            <div class="card-header">
              <h5><i class="fas fa-exclamation-triangle"></i> Low Stock Alert</h5>
            </div>
            <div class="card-body">
              <div *ngIf="lowStockProducts.length === 0" class="text-center text-muted">
                <i class="fas fa-check-circle fa-3x mb-3"></i>
                <p>All products are well stocked!</p>
              </div>
              <div *ngFor="let product of lowStockProducts" class="alert alert-warning">
                <strong>{{ product.name }}</strong><br>
                <small>Stock: {{ product.stock }} units</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Orders -->
      <div class="row">
        <div class="col-12">
          <div class="card">
            <div class="card-header d-flex justify-content-between align-items-center">
              <h5><i class="fas fa-list"></i> Recent Orders</h5>
              <a href="/orders" class="btn btn-sm btn-outline-primary">View All</a>
            </div>
            <div class="card-body">
              <div class="table-responsive">
                <table class="table table-hover">
                  <thead>
                    <tr>
                      <th>Order #</th>
                      <th>Customer</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let order of recentOrders">
                      <td><strong>{{ order.orderNumber }}</strong></td>
                      <td>{{ order.customerName }}</td>
                      <td>\${{ order.totalAmount | number:'1.2-2' }}</td>
                      <td>
                        <span class="badge" [ngClass]="getStatusClass(order.status)">
                          {{ order.status | titlecase }}
                        </span>
                      </td>
                      <td>{{ order.orderDate | date:'short' }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      padding: 20px;
    }
    .stat-card {
      border: none;
      border-radius: 10px;
      box-shadow: 0 4px 6px rgba(0,0,0,0.1);
    }
    .stat-icon {
      opacity: 0.8;
    }
    .card {
      border: none;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      border-radius: 8px;
    }
    .card-header {
      background-color: #f8f9fa;
      border-bottom: 1px solid #dee2e6;
    }
    .badge-pending { background-color: #ffc107; }
    .badge-processing { background-color: #17a2b8; }
    .badge-shipped { background-color: #007bff; }
    .badge-delivered { background-color: #28a745; }
    .badge-cancelled { background-color: #dc3545; }
  `]
})
export class DashboardComponent implements OnInit {
  orderStats: OrderStats | null = null;
  products: Product[] = [];
  lowStockProducts: Product[] = [];
  recentOrders: any[] = [];

  constructor(
    private orderService: OrderService,
    private productService: ProductService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    // Load order statistics
    this.orderService.getOrderStats().subscribe(stats => {
      this.orderStats = stats;
    });

    // Load products and check for low stock
    this.productService.getProducts().subscribe(products => {
      this.products = products;
      this.lowStockProducts = products.filter(p => p.stock < 30);
    });

    // Load recent orders
    this.orderService.getOrders().subscribe(orders => {
      this.recentOrders = orders.slice(0, 5); // Show only 5 recent orders
    });

    // Initialize chart after data loads
    setTimeout(() => this.initChart(), 1000);
  }

  getStatusClass(status: string): string {
    return `badge-${status}`;
  }

  private initChart(): void {
    // Mock chart implementation (would use Chart.js in real app)
    const canvas = document.getElementById('salesChart') as HTMLCanvasElement;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Simple mock chart visualization
        ctx.fillStyle = '#007bff';
        ctx.fillRect(50, 150, 60, 50);
        ctx.fillRect(130, 120, 60, 80);
        ctx.fillRect(210, 100, 60, 100);
        ctx.fillRect(290, 80, 60, 120);
        
        ctx.fillStyle = '#333';
        ctx.font = '14px Arial';
        ctx.fillText('Sales Trend (Mock Chart)', 50, 30);
      }
    }
  }
}