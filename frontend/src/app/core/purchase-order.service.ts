import { Injectable } from '@angular/core';
import { WorkflowService } from './crud.service';
import { PurchaseOrder, PurchaseOrderRequest, PurchaseOrderStatus } from './models';

@Injectable({ providedIn: 'root' })
export class PurchaseOrderService extends WorkflowService<
  PurchaseOrder,
  PurchaseOrderRequest,
  PurchaseOrderStatus
> {
  constructor() {
    super('purchase-orders');
  }
}
