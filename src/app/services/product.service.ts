import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { delay, map } from 'rxjs/operators';
import { Product, Category, ProductFilter } from '../models/product.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private mockProducts: Product[] = [
    {
      id: 1,
      name: 'Wireless Bluetooth Headphones',
      description: 'High-quality wireless headphones with noise cancellation',
      price: 199.99,
      category: 'Electronics',
      stock: 45,
      imageUrl: 'assets/images/headphones.jpg',
      sku: 'WBH-001',
      status: 'active',
      createdAt: new Date('2023-01-15'),
      updatedAt: new Date('2023-12-01'),
      rating: 4.5,
      reviewCount: 128
    },
    {
      id: 2,
      name: 'Smart Fitness Watch',
      description: 'Advanced fitness tracking with heart rate monitor',
      price: 299.99,
      category: 'Electronics',
      stock: 23,
      imageUrl: 'assets/images/watch.jpg',
      sku: 'SFW-002',
      status: 'active',
      createdAt: new Date('2023-02-20'),
      updatedAt: new Date('2023-11-28'),
      rating: 4.2,
      reviewCount: 89
    },
    {
      id: 3,
      name: 'Organic Cotton T-Shirt',
      description: 'Comfortable organic cotton t-shirt in various colors',
      price: 29.99,
      category: 'Clothing',
      stock: 156,
      imageUrl: 'assets/images/tshirt.jpg',
      sku: 'OCT-003',
      status: 'active',
      createdAt: new Date('2023-03-10'),
      updatedAt: new Date('2023-12-05'),
      rating: 4.0,
      reviewCount: 234
    }
  ];

  constructor(private http: HttpClient) {}

  getProducts(filter?: ProductFilter): Observable<Product[]> {
    let filteredProducts = [...this.mockProducts];

    if (filter) {
      if (filter.category) {
        filteredProducts = filteredProducts.filter(p => p.category === filter.category);
      }
      if (filter.search) {
        filteredProducts = filteredProducts.filter(p => 
          p.name.toLowerCase().includes(filter.search!.toLowerCase()) ||
          p.description.toLowerCase().includes(filter.search!.toLowerCase())
        );
      }
      if (filter.status) {
        filteredProducts = filteredProducts.filter(p => p.status === filter.status);
      }
    }

    return of(filteredProducts).pipe(delay(500));
  }

  getProduct(id: number): Observable<Product | undefined> {
    const product = this.mockProducts.find(p => p.id === id);
    return of(product).pipe(delay(300));
  }

  getCategories(): Observable<Category[]> {
    const categories: Category[] = [
      { id: 1, name: 'Electronics', description: 'Electronic devices and gadgets', productCount: 2 },
      { id: 2, name: 'Clothing', description: 'Apparel and fashion items', productCount: 1 },
      { id: 3, name: 'Home & Garden', description: 'Home improvement and garden supplies', productCount: 0 }
    ];
    return of(categories).pipe(delay(200));
  }

  updateProduct(product: Product): Observable<Product> {
    const index = this.mockProducts.findIndex(p => p.id === product.id);
    if (index !== -1) {
      this.mockProducts[index] = { ...product, updatedAt: new Date() };
    }
    return of(product).pipe(delay(800));
  }

  deleteProduct(id: number): Observable<boolean> {
    const index = this.mockProducts.findIndex(p => p.id === id);
    if (index !== -1) {
      this.mockProducts.splice(index, 1);
      return of(true).pipe(delay(500));
    }
    return of(false).pipe(delay(500));
  }
}