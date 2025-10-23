import { Component, OnInit } from '@angular/core';
import { ProductService } from '../services/product.service';
import { Product, ProductFilter } from '../models/product.model';

@Component({
  selector: 'app-product-list',
  template: `
    <div class="product-list-container">
      <div class="row mb-4">
        <div class="col-md-6">
          <h2><i class="fas fa-box"></i> Product Management</h2>
        </div>
        <div class="col-md-6 text-right">
          <button class="btn btn-primary">
            <i class="fas fa-plus"></i> Add New Product
          </button>
        </div>
      </div>

      <!-- Filters -->
      <div class="card mb-4">
        <div class="card-body">
          <div class="row">
            <div class="col-md-4">
              <div class="form-group">
                <label>Search Products</label>
                <input 
                  type="text" 
                  class="form-control" 
                  placeholder="Search by name or description..."
                  [(ngModel)]="filter.search"
                  (input)="applyFilter()">
              </div>
            </div>
            <div class="col-md-3">
              <div class="form-group">
                <label>Category</label>
                <select class="form-control" [(ngModel)]="filter.category" (change)="applyFilter()">
                  <option value="">All Categories</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Clothing">Clothing</option>
                  <option value="Home & Garden">Home & Garden</option>
                </select>
              </div>
            </div>
            <div class="col-md-3">
              <div class="form-group">
                <label>Status</label>
                <select class="form-control" [(ngModel)]="filter.status" (change)="applyFilter()">
                  <option value="">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="discontinued">Discontinued</option>
                </select>
              </div>
            </div>
            <div class="col-md-2">
              <div class="form-group">
                <label>&nbsp;</label>
                <button class="btn btn-secondary btn-block" (click)="clearFilters()">
                  <i class="fas fa-times"></i> Clear
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Loading State -->
      <div *ngIf="isLoading" class="text-center py-5">
        <div class="spinner-border text-primary" role="status">
          <span class="sr-only">Loading...</span>
        </div>
        <p class="mt-3">Loading products...</p>
      </div>

      <!-- Products Table -->
      <div *ngIf="!isLoading" class="card">
        <div class="card-body">
          <div class="table-responsive">
            <table class="table table-hover">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Product Name</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Rating</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let product of filteredProducts">
                  <td>
                    <img [src]="product.imageUrl" [alt]="product.name" 
                         class="product-thumbnail" 
                         onerror="this.src='assets/images/placeholder.jpg'">
                  </td>
                  <td>
                    <strong>{{ product.name }}</strong><br>
                    <small class="text-muted">{{ product.description | slice:0:50 }}...</small>
                  </td>
                  <td><code>{{ product.sku }}</code></td>
                  <td>
                    <span class="badge badge-secondary">{{ product.category }}</span>
                  </td>
                  <td><strong>\${{ product.price | number:'1.2-2' }}</strong></td>
                  <td>
                    <span [class]="getStockClass(product.stock)">
                      {{ product.stock }} units
                    </span>
                  </td>
                  <td>
                    <span class="badge" [ngClass]="getStatusClass(product.status)">
                      {{ product.status | titlecase }}
                    </span>
                  </td>
                  <td>
                    <div class="rating">
                      <span class="text-warning">
                        <i class="fas fa-star" *ngFor="let star of getStars(product.rating)"></i>
                      </span>
                      <small class="text-muted">({{ product.reviewCount }})</small>
                    </div>
                  </td>
                  <td>
                    <div class="btn-group" role="group">
                      <button class="btn btn-sm btn-outline-primary" title="Edit">
                        <i class="fas fa-edit"></i>
                      </button>
                      <button class="btn btn-sm btn-outline-info" title="View">
                        <i class="fas fa-eye"></i>
                      </button>
                      <button class="btn btn-sm btn-outline-danger" title="Delete" 
                              (click)="deleteProduct(product)">
                        <i class="fas fa-trash"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div *ngIf="filteredProducts.length === 0" class="text-center py-5">
            <i class="fas fa-search fa-3x text-muted mb-3"></i>
            <h5>No products found</h5>
            <p class="text-muted">Try adjusting your search criteria</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .product-list-container {
      padding: 20px;
    }
    .product-thumbnail {
      width: 50px;
      height: 50px;
      object-fit: cover;
      border-radius: 4px;
    }
    .stock-low { color: #dc3545; font-weight: bold; }
    .stock-medium { color: #ffc107; font-weight: bold; }
    .stock-high { color: #28a745; }
    .badge-active { background-color: #28a745; }
    .badge-inactive { background-color: #6c757d; }
    .badge-discontinued { background-color: #dc3545; }
    .rating {
      display: flex;
      align-items: center;
      gap: 5px;
    }
  `]
})
export class ProductListComponent implements OnInit {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  isLoading = false;
  filter: ProductFilter = {};

  constructor(private productService: ProductService) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.isLoading = true;
    this.productService.getProducts().subscribe({
      next: (products) => {
        this.products = products;
        this.filteredProducts = products;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading products:', error);
        this.isLoading = false;
      }
    });
  }

  applyFilter(): void {
    this.isLoading = true;
    this.productService.getProducts(this.filter).subscribe({
      next: (products) => {
        this.filteredProducts = products;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error filtering products:', error);
        this.isLoading = false;
      }
    });
  }

  clearFilters(): void {
    this.filter = {};
    this.filteredProducts = this.products;
  }

  getStockClass(stock: number): string {
    if (stock < 10) return 'stock-low';
    if (stock < 30) return 'stock-medium';
    return 'stock-high';
  }

  getStatusClass(status: string): string {
    return `badge-${status}`;
  }

  getStars(rating: number): number[] {
    return Array(Math.floor(rating)).fill(0);
  }

  deleteProduct(product: Product): void {
    if (confirm(`Are you sure you want to delete "${product.name}"?`)) {
      this.productService.deleteProduct(product.id).subscribe({
        next: (success) => {
          if (success) {
            this.loadProducts();
          }
        },
        error: (error) => {
          console.error('Error deleting product:', error);
        }
      });
    }
  }
}