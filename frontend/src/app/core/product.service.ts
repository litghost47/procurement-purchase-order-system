import { Injectable } from '@angular/core';
import { CrudService } from './crud.service';
import { Product, ProductRequest } from './models';

@Injectable({ providedIn: 'root' })
export class ProductService extends CrudService<Product, ProductRequest> {
  constructor() {
    super('products');
  }
}
