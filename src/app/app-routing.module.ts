import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';
import { LoginComponent } from './components/login.component';
import { DashboardComponent } from './components/dashboard.component';
import { ProductListComponent } from './components/product-list.component';
import { OrderListComponent } from './components/order-list.component';

const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { 
    path: 'dashboard', 
    component: DashboardComponent, 
    canActivate: [AuthGuard],
    data: { title: 'Dashboard' }
  },
  { 
    path: 'products', 
    component: ProductListComponent, 
    canActivate: [AuthGuard],
    data: { title: 'Products' }
  },
  { 
    path: 'orders', 
    component: OrderListComponent, 
    canActivate: [AuthGuard],
    data: { title: 'Orders' }
  },
  { path: '**', redirectTo: '/dashboard' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { 
    enableTracing: false,
    useHash: false
  })],
  exports: [RouterModule]
})
export class AppRoutingModule { }