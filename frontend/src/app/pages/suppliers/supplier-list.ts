import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Supplier } from '../../core/models';
import { SupplierService } from '../../core/supplier.service';
import { Column, DataTable } from '../../shared/data-table';
import { EmptyState } from '../../shared/empty-state';
import { FilterBar } from '../../shared/filter-bar';
import { ListPage } from '../../shared/list-page';
import { PageState } from '../../shared/page-state';

@Component({
  selector: 'app-supplier-list',
  imports: [RouterLink, DataTable, EmptyState, FilterBar, PageState],
  templateUrl: './supplier-list.html',
})
export class SupplierList extends ListPage<Supplier> {
  private readonly service = inject(SupplierService);

  protected readonly statuses = [
    { value: 'ACTIVE', label: 'Active' },
    { value: 'INACTIVE', label: 'Inactive' },
  ];
  protected readonly columns: Column<Supplier>[] = [
    { key: 'companyName', label: 'Company' },
    { key: 'supplierCode', label: 'Code' },
    { key: 'contactPerson', label: 'Contact' },
    { key: 'phone', label: 'Phone' },
    { key: 'city', label: 'City' },
    { key: 'status', label: 'Status', kind: 'status' },
  ];
  protected readonly link = (row: Supplier) => ['/suppliers', row.supplierId];

  protected fetch(search: string, status: string) {
    return this.service.list({ search, status });
  }
}
