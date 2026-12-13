import { Routes } from '@angular/router';

export const adminRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./admin-layout').then((m) => m.AdminLayout),
    children: [
      {
        path: '',
        title: 'Admin dashboard — Nova',
        loadComponent: () => import('./dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        path: 'products',
        title: 'Products — Nova admin',
        loadComponent: () => import('./products/products-list').then((m) => m.ProductsList),
      },
      {
        path: 'products/new',
        title: 'New product — Nova admin',
        loadComponent: () => import('./products/product-form').then((m) => m.ProductForm),
      },
      {
        path: 'products/:id',
        title: 'Edit product — Nova admin',
        loadComponent: () => import('./products/product-form').then((m) => m.ProductForm),
      },
      {
        path: 'categories',
        title: 'Categories — Nova admin',
        loadComponent: () => import('./categories/categories-list').then((m) => m.CategoriesList),
      },
      {
        path: 'categories/new',
        title: 'New category — Nova admin',
        loadComponent: () => import('./categories/category-form').then((m) => m.CategoryForm),
      },
      {
        path: 'categories/:id',
        title: 'Edit category — Nova admin',
        loadComponent: () => import('./categories/category-form').then((m) => m.CategoryForm),
      },
      {
        path: 'brands',
        title: 'Brands — Nova admin',
        loadComponent: () => import('./brands/brands-list').then((m) => m.BrandsList),
      },
      {
        path: 'brands/new',
        title: 'New brand — Nova admin',
        loadComponent: () => import('./brands/brand-form').then((m) => m.BrandForm),
      },
      {
        path: 'brands/:id',
        title: 'Edit brand — Nova admin',
        loadComponent: () => import('./brands/brand-form').then((m) => m.BrandForm),
      },
      {
        path: 'orders',
        title: 'Orders — Nova admin',
        loadComponent: () => import('./orders/orders-list').then((m) => m.OrdersList),
      },
    ],
  },
];
