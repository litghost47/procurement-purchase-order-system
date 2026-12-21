import { Injectable } from '@angular/core';
import { WorkflowService } from './crud.service';
import { Requisition, RequisitionRequest, RequisitionStatus } from './models';

@Injectable({ providedIn: 'root' })
export class RequisitionService extends WorkflowService<Requisition, RequisitionRequest, RequisitionStatus> {
  constructor() {
    super('requisitions');
  }
}
