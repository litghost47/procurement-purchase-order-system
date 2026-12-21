import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Requisition } from '../../core/models';
import { RequisitionService } from '../../core/requisition.service';
import { statusLabel } from '../../core/status-labels';
import { Column, DataTable } from '../../shared/data-table';
import { EmptyState } from '../../shared/empty-state';
import { FilterBar } from '../../shared/filter-bar';
import { ListPage } from '../../shared/list-page';
import { PageState } from '../../shared/page-state';

@Component({
  selector: 'app-requisition-list',
  imports: [RouterLink, DataTable, EmptyState, FilterBar, PageState],
  templateUrl: './requisition-list.html',
})
export class RequisitionList extends ListPage<Requisition> {
  private readonly service = inject(RequisitionService);

  protected readonly statuses = ['DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED', 'ORDERED', 'CLOSED'].map((value) => ({
    value,
    label: statusLabel(value),
  }));
  protected readonly columns: Column<Requisition>[] = [
    { key: 'requestNumber', label: 'Number' },
    { key: 'productName', label: 'Product' },
    { key: 'quantity', label: 'Quantity', kind: 'number' },
    { key: 'department', label: 'Department' },
    { key: 'requestedBy', label: 'Requested by' },
    { key: 'requiredDate', label: 'Required by', kind: 'date' },
    { key: 'estimatedTotal', label: 'Estimate', kind: 'money' },
    { key: 'status', label: 'Status', kind: 'status' },
  ];
  protected readonly link = (row: Requisition) => ['/requisitions', row.requisitionId];

  protected fetch(search: string, status: string) {
    return this.service.list({ search, status });
  }
}
