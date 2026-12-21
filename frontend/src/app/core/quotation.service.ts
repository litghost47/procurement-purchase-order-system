import { Injectable } from '@angular/core';
import { WorkflowService } from './crud.service';
import { Quotation, QuotationRequest, QuotationStatus } from './models';

@Injectable({ providedIn: 'root' })
export class QuotationService extends WorkflowService<Quotation, QuotationRequest, QuotationStatus> {
  constructor() {
    super('quotations');
  }
}
