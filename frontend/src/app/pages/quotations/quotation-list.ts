import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Quotation } from '../../core/models';
import { QuotationService } from '../../core/quotation.service';
import { quotationStatus } from '../../core/status-labels';
import { Column, DataTable } from '../../shared/data-table';
import { EmptyState } from '../../shared/empty-state';
import { FilterBar } from '../../shared/filter-bar';
import { ListPage } from '../../shared/list-page';
import { PageState } from '../../shared/page-state';

@Component({
  selector: 'app-quotation-list',
  imports: [RouterLink, DataTable, EmptyState, FilterBar, PageState],
  templateUrl: './quotation-list.html',
})
export class QuotationList extends ListPage<Quotation> {
  private readonly service = inject(QuotationService);

  protected readonly statuses = [
    { value: 'RECEIVED', label: 'Awaiting review' },
    { value: 'ACCEPTED', label: 'Accepted' },
    { value: 'REJECTED', label: 'Rejected' },
  ];
  protected readonly columns: Column<Quotation>[] = [
    { key: 'quotationNumber', label: 'Number' },
    { key: 'supplierName', label: 'Supplier' },
    { key: 'requestNumber', label: 'Requisition' },
    { key: 'productName', label: 'Product' },
    { key: 'quotedAmount', label: 'Quoted amount', kind: 'money' },
    { key: 'deliveryDays', label: 'Delivery days', kind: 'number' },
    { key: 'validityDate', label: 'Valid until', kind: 'date' },
    { key: 'status', label: 'Status', kind: 'status', value: (row) => quotationStatus(row.status) },
  ];
  protected readonly link = (row: Quotation) => ['/quotations', row.quotationId];

  protected fetch(search: string, status: string) {
    return this.service.list({ search, status });
  }
}
