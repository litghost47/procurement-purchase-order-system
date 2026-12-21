import { Injectable } from '@angular/core';
import { CrudService } from './crud.service';
import { Supplier, SupplierRequest } from './models';

@Injectable({ providedIn: 'root' })
export class SupplierService extends CrudService<Supplier, SupplierRequest> {
  constructor() {
    super('suppliers');
  }
}
