import { Component, OnInit } from '@angular/core';
import { OrderService } from '../services/order.service';
import { Order } from '../models/order.model';

@Component({
  selector: 'app-order-list',
  template: `
    <div class="order-list-container">
      <div class="row mb-4">
        <div class="col-md-6">
          <h2><i class="fas fa-shopping-cart"></i> Order Management</h2>
        </div>
        <div class="col-md-6 text-right">
          <div class="btn-group">
            <button class="btn btn-outline-secondary" (click)="filterByStatus('')" 
                    [class.active]="selectedStatus === ''">
              All Orders
            </button>
            <button class="btn btn-outline-warning" (click)="filterByStatus('pending')"
                    [class.active]="selectedStatus === 'pending'">
              Pending
            </button>
            <button class="btn btn-outline-info" (click)="filterByStatus('processing')"
                    [class.active]="selectedStatus === 'processing'">
              Processing
            </button>
            <button class="btn btn-outline-primary" (click)="filterByStatus('shipped')"
                    [class.active]="selectedStatus === 'shipped'">
              Shipped
            </button>
            <button class="btn btn-outline-success" (click)="filterByStatus('delivered')"
                    [class.active]="selectedStatus === 'delivered'">
              Delivered
            </button>
          </div>
        </div>
      </div>

      <!-- Loading State -->
      <div *ngIf="isLoading" class="text-center py-5">
        <div class="spinner-border text-primary" role="status">
          <span class="sr-only">Loading...</span>
        </div>
        <p class="mt-3">Loading orders...</p>
      </div>

      <!-- Orders List -->
      <div *ngIf="!isLoading" class="row">
        <div class="col-12" *ngFor="let order of filteredOrders">
          <div class="card mb-3 order-card">
            <div class="card-header d-flex justify-content-between align-items-center">
              <div>
                <h5 class="mb-0">{{ order.orderNumber }}</h5>
                <small class="text-muted">{{ order.orderDate | date:'medium' }}</small>
              </div>
              <div class="d-flex align-items-center gap-3">
                <span class="badge badge-lg" [ngClass]="getStatusClass(order.status)">
                  {{ order.status | titlecase }}
                </span>
                <div class="dropdown">
                  <button class="btn btn-sm btn-outline-secondary dropdown-toggle" 
                          type="button" data-toggle="dropdown">
                    Actions
                  </button>
                  <div class="dropdown-menu">
                    <a class="dropdown-item" href="#" (click)="viewOrder(order)">
                      <i class="fas fa-eye"></i> View Details
                    </a>
                    <a class="dropdown-item" href="#" (click)="updateStatus(order, 'processing')"
                       *ngIf="order.status === 'pending'">
                      <i class="fas fa-play"></i> Mark as Processing
                    </a>
                    <a class="dropdown-item" href="#" (click)="updateStatus(order, 'shipped')"
                       *ngIf="order.status === 'processing'">
                      <i class="fas fa-truck"></i> Mark as Shipped
                    </a>
                    <a class="dropdown-item" href="#" (click)="updateStatus(order, 'delivered')"
                       *ngIf="order.status === 'shipped'">
                      <i class="fas fa-check"></i> Mark as Delivered
                    </a>
                    <div class="dropdown-divider"></div>
                    <a class="dropdown-item text-danger" href="#" (click)="cancelOrder(order)"
                       *ngIf="order.status !== 'delivered' && order.status !== 'cancelled'">
                      <i class="fas fa-times"></i> Cancel Order
                    </a>
                  </div>
                </div>
              </div>
            </div>
            <div class="card-body">
              <div class="row">
                <div class="col-md-6">
                  <h6><i class="fas fa-user"></i> Customer Information</h6>
                  <p class="mb-1"><strong>{{ order.customerName }}</strong></p>
                  <p class="mb-1 text-muted">{{ order.customerEmail }}</p>
                  <p class="mb-0 text-muted">
                    <i class="fas fa-map-marker-alt"></i>
                    {{ order.shippingAddress.city }}, {{ order.shippingAddress.state }}
                  </p>
                </div>
                <div class="col-md-6">
                  <h6><i class="fas fa-credit-card"></i> Payment & Shipping</h6>
                  <p class="mb-1">
                    <strong>Total: \${{ order.totalAmount | number:'1.2-2' }}</strong>
                  </p>
                  <p class="mb-1">
                    Payment: 
                    <span class="badge" [ngClass]="getPaymentStatusClass(order.paymentStatus)">
                      {{ order.paymentStatus | titlecase }}
                    </span>
                  </p>
                  <p class="mb-0" *ngIf="order.shippedDate">
                    <i class="fas fa-truck"></i> Shipped: {{ order.shippedDate | date:'short' }}
                  </p>
                </div>
              </div>
              
              <hr>
              
              <h6><i class="fas fa-box"></i> Order Items ({{ order.items.length }})</h6>
              <div class="row">
                <div class="col-md-8">
                  <div class="order-items">
                    <div *ngFor="let item of order.items" class="item-row">
                      <span class="item-name">{{ item.productName }}</span>
                      <span class="item-details">
                        {{ item.quantity }}x \${{ item.unitPrice | number:'1.2-2' }} = 
                        <strong>\${{ item.totalPrice | number:'1.2-2' }}</strong>
                      </span>
                    </div>
                  </div>
                </div>
                <div class="col-md-4 text-right">
                  <div class="order-timeline" *ngIf="order.status !== 'pending'">
                    <small class="text-muted">Order Timeline:</small>
                    <div class="timeline-item">
                      <i class="fas fa-check text-success"></i> Ordered: {{ order.orderDate | date:'short' }}
                    </div>
                    <div class="timeline-item" *ngIf="order.shippedDate">
                      <i class="fas fa-truck text-info"></i> Shipped: {{ order.shippedDate | date:'short' }}
                    </div>
                    <div class="timeline-item" *ngIf="order.deliveredDate">
                      <i class="fas fa-home text-success"></i> Delivered: {{ order.deliveredDate | date:'short' }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div *ngIf="!isLoading && filteredOrders.length === 0" class="text-center py-5">
        <i class="fas fa-inbox fa-3x text-muted mb-3"></i>
        <h5>No orders found</h5>
        <p class="text-muted">No orders match the selected criteria</p>
      </div>
    </div>
  `,
  styles: [`
    .order-list-container {
      padding: 20px;
    }
    .order-card {
      border: none;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      transition: box-shadow 0.3s ease;
    }
    .order-card:hover {
      box-shadow: 0 4px 8px rgba(0,0,0,0.15);
    }
    .badge-lg {
      padding: 0.5rem 0.75rem;
      font-size: 0.875rem;
    }
    .badge-pending { background-color: #ffc107; color: #212529; }
    .badge-processing { background-color: #17a2b8; }
    .badge-shipped { background-color: #007bff; }
    .badge-delivered { background-color: #28a745; }
    .badge-cancelled { background-color: #dc3545; }
    .badge-paid { background-color: #28a745; }
    .badge-failed { background-color: #dc3545; }
    .badge-refunded { background-color: #6c757d; }
    .item-row {
      display: flex;
      justify-content: space-between;
      padding: 0.25rem 0;
      border-bottom: 1px solid #f8f9fa;
    }
    .item-name {
      font-weight: 500;
    }
    .item-details {
      color: #6c757d;
    }
    .timeline-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 0.25rem;
      font-size: 0.875rem;
    }
    .btn-group .btn.active {
      background-color: #007bff;
      color: white;
    }
  `]
})
export class OrderListComponent implements OnInit {
  orders: Order[] = [];
  filteredOrders: Order[] = [];
  isLoading = false;
  selectedStatus = '';

  constructor(private orderService: OrderService) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.isLoading = true;
    this.orderService.getOrders().subscribe({
      next: (orders) => {
        this.orders = orders;
        this.filteredOrders = orders;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading orders:', error);
        this.isLoading = false;
      }
    });
  }

  filterByStatus(status: string): void {
    this.selectedStatus = status;
    if (status === '') {
      this.filteredOrders = this.orders;
    } else {
      this.filteredOrders = this.orders.filter(order => order.status === status);
    }
  }

  getStatusClass(status: string): string {
    return `badge-${status}`;
  }

  getPaymentStatusClass(status: string): string {
    return `badge-${status}`;
  }

  updateStatus(order: Order, newStatus: Order['status']): void {
    this.orderService.updateOrderStatus(order.id, newStatus).subscribe({
      next: (updatedOrder) => {
        const index = this.orders.findIndex(o => o.id === order.id);
        if (index !== -1) {
          this.orders[index] = updatedOrder;
          this.filterByStatus(this.selectedStatus);
        }
      },
      error: (error) => {
        console.error('Error updating order status:', error);
      }
    });
  }

  viewOrder(order: Order): void {
    // In a real app, this would navigate to order details page
    alert(`Viewing order details for ${order.orderNumber}`);
  }

  cancelOrder(order: Order): void {
    if (confirm(`Are you sure you want to cancel order ${order.orderNumber}?`)) {
      this.updateStatus(order, 'cancelled');
    }
  }
}