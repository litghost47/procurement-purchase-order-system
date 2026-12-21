import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PurchaseOrder } from '../../core/models';
import { PurchaseOrderService } from '../../core/purchase-order.service';
import { statusLabel } from '../../core/status-labels';
import { Column, DataTable } from '../../shared/data-table';
import { EmptyState } from '../../shared/empty-state';
import { FilterBar } from '../../shared/filter-bar';
import { ListPage } from '../../shared/list-page';
import { PageState } from '../../shared/page-state';

@Component({
  selector: 'app-order-list',
  imports: [RouterLink, DataTable, EmptyState, FilterBar, PageState],
  templateUrl: './order-list.html',
})
export class OrderList extends ListPage<PurchaseOrder> {
  private readonly service = inject(PurchaseOrderService);

  protected readonly statuses = ['DRAFT', 'ISSUED', 'PARTIALLY_RECEIVED', 'RECEIVED', 'CANCELLED'].map((value) => ({
    value,
    label: statusLabel(value),
  }));
  protected readonly columns: Column<PurchaseOrder>[] = [
    { key: 'poNumber', label: 'Number' },
    { key: 'supplierName', label: 'Supplier' },
    { key: 'productName', label: 'Product' },
    { key: 'quantity', label: 'Quantity', kind: 'number' },
    {
      key: 'expectedDeliveryDate',
      label: 'Expected delivery',
      kind: 'date',
      flag: (row) => (row.delayed ? 'Delayed' : null),
    },
    { key: 'totalAmount', label: 'Total', kind: 'money' },
    { key: 'status', label: 'Status', kind: 'status' },
  ];
  protected readonly link = (row: PurchaseOrder) => ['/purchase-orders', row.purchaseOrderId];

  protected fetch(search: string, status: string) {
    return this.service.list({ search, status });
  }
}
