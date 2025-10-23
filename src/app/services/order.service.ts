import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { Order, OrderStats } from '../models/order.model';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private mockOrders: Order[] = [
    {
      id: 1,
      orderNumber: 'ORD-2023-001',
      customerId: 101,
      customerName: 'Alice Johnson',
      customerEmail: 'alice@example.com',
      items: [
        { productId: 1, productName: 'Wireless Bluetooth Headphones', quantity: 1, unitPrice: 199.99, totalPrice: 199.99 }
      ],
      totalAmount: 199.99,
      status: 'delivered',
      paymentStatus: 'paid',
      shippingAddress: {
        street: '123 Main St',
        city: 'New York',
        state: 'NY',
        zipCode: '10001',
        country: 'USA'
      },
      billingAddress: {
        street: '123 Main St',
        city: 'New York',
        state: 'NY',
        zipCode: '10001',
        country: 'USA'
      },
      orderDate: new Date('2023-12-01'),
      shippedDate: new Date('2023-12-02'),
      deliveredDate: new Date('2023-12-05')
    },
    {
      id: 2,
      orderNumber: 'ORD-2023-002',
      customerId: 102,
      customerName: 'Bob Smith',
      customerEmail: 'bob@example.com',
      items: [
        { productId: 2, productName: 'Smart Fitness Watch', quantity: 1, unitPrice: 299.99, totalPrice: 299.99 },
        { productId: 3, productName: 'Organic Cotton T-Shirt', quantity: 2, unitPrice: 29.99, totalPrice: 59.98 }
      ],
      totalAmount: 359.97,
      status: 'processing',
      paymentStatus: 'paid',
      shippingAddress: {
        street: '456 Oak Ave',
        city: 'Los Angeles',
        state: 'CA',
        zipCode: '90210',
        country: 'USA'
      },
      billingAddress: {
        street: '456 Oak Ave',
        city: 'Los Angeles',
        state: 'CA',
        zipCode: '90210',
        country: 'USA'
      },
      orderDate: new Date('2023-12-10')
    }
  ];

  constructor() {}

  getOrders(): Observable<Order[]> {
    return of(this.mockOrders).pipe(delay(600));
  }

  getOrder(id: number): Observable<Order | undefined> {
    const order = this.mockOrders.find(o => o.id === id);
    return of(order).pipe(delay(400));
  }

  updateOrderStatus(orderId: number, status: Order['status']): Observable<Order> {
    const order = this.mockOrders.find(o => o.id === orderId);
    if (order) {
      order.status = status;
      if (status === 'shipped' && !order.shippedDate) {
        order.shippedDate = new Date();
      }
      if (status === 'delivered' && !order.deliveredDate) {
        order.deliveredDate = new Date();
      }
    }
    return of(order!).pipe(delay(700));
  }

  getOrderStats(): Observable<OrderStats> {
    const stats: OrderStats = {
      totalOrders: this.mockOrders.length,
      pendingOrders: this.mockOrders.filter(o => o.status === 'pending').length,
      completedOrders: this.mockOrders.filter(o => o.status === 'delivered').length,
      totalRevenue: this.mockOrders.reduce((sum, order) => sum + order.totalAmount, 0),
      averageOrderValue: this.mockOrders.reduce((sum, order) => sum + order.totalAmount, 0) / this.mockOrders.length
    };
    return of(stats).pipe(delay(300));
  }
}