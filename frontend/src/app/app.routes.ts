import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  {
    path: 'dashboard',
    title: 'Dashboard',
    loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.DashboardPage),
  },
  {
    path: 'suppliers',
    title: 'Suppliers',
    children: [
      { path: '', loadComponent: () => import('./pages/suppliers/supplier-list').then((m) => m.SupplierList) },
      { path: 'new', loadComponent: () => import('./pages/suppliers/supplier-form').then((m) => m.SupplierForm) },
      { path: ':id', loadComponent: () => import('./pages/suppliers/supplier-detail').then((m) => m.SupplierDetail) },
      { path: ':id/edit', loadComponent: () => import('./pages/suppliers/supplier-form').then((m) => m.SupplierForm) },
    ],
  },
  {
    path: 'products',
    title: 'Products',
    children: [
      { path: '', loadComponent: () => import('./pages/products/product-list').then((m) => m.ProductList) },
      { path: 'new', loadComponent: () => import('./pages/products/product-form').then((m) => m.ProductForm) },
      { path: ':id', loadComponent: () => import('./pages/products/product-detail').then((m) => m.ProductDetail) },
      { path: ':id/edit', loadComponent: () => import('./pages/products/product-form').then((m) => m.ProductForm) },
    ],
  },
  {
    path: 'requisitions',
    title: 'Requisitions',
    children: [
      { path: '', loadComponent: () => import('./pages/requisitions/requisition-list').then((m) => m.RequisitionList) },
      { path: 'new', loadComponent: () => import('./pages/requisitions/requisition-form').then((m) => m.RequisitionForm) },
      { path: ':id', loadComponent: () => import('./pages/requisitions/requisition-detail').then((m) => m.RequisitionDetail) },
      { path: ':id/edit', loadComponent: () => import('./pages/requisitions/requisition-form').then((m) => m.RequisitionForm) },
    ],
  },
  {
    path: 'quotations',
    title: 'Quotations',
    children: [
      { path: '', loadComponent: () => import('./pages/quotations/quotation-list').then((m) => m.QuotationList) },
      { path: 'new', loadComponent: () => import('./pages/quotations/quotation-form').then((m) => m.QuotationForm) },
      { path: 'compare', loadComponent: () => import('./pages/quotations/quotation-compare').then((m) => m.QuotationCompare) },
      { path: ':id', loadComponent: () => import('./pages/quotations/quotation-detail').then((m) => m.QuotationDetail) },
      { path: ':id/edit', loadComponent: () => import('./pages/quotations/quotation-form').then((m) => m.QuotationForm) },
    ],
  },
  {
    path: 'purchase-orders',
    title: 'Purchase orders',
    children: [
      { path: '', loadComponent: () => import('./pages/orders/order-list').then((m) => m.OrderList) },
      { path: 'new', loadComponent: () => import('./pages/orders/order-form').then((m) => m.OrderForm) },
      { path: ':id', loadComponent: () => import('./pages/orders/order-detail').then((m) => m.OrderDetail) },
      { path: ':id/edit', loadComponent: () => import('./pages/orders/order-form').then((m) => m.OrderForm) },
    ],
  },
  {
    path: '**',
    title: 'Page not found',
    loadComponent: () => import('./pages/not-found').then((m) => m.NotFound),
  },
];
