import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../../core/models';
import { ProductService } from '../../core/product.service';
import { Column, DataTable } from '../../shared/data-table';
import { EmptyState } from '../../shared/empty-state';
import { FilterBar } from '../../shared/filter-bar';
import { ListPage } from '../../shared/list-page';
import { PageState } from '../../shared/page-state';

@Component({
  selector: 'app-product-list',
  imports: [RouterLink, DataTable, EmptyState, FilterBar, PageState],
  templateUrl: './product-list.html',
})
export class ProductList extends ListPage<Product> {
  private readonly service = inject(ProductService);

  protected readonly statuses = [
    { value: 'true', label: 'Active' },
    { value: 'false', label: 'Inactive' },
  ];
  protected readonly columns: Column<Product>[] = [
    { key: 'productName', label: 'Product' },
    { key: 'sku', label: 'SKU' },
    { key: 'unit', label: 'Unit' },
    { key: 'standardPrice', label: 'Standard price', kind: 'money' },
    { key: 'active', label: 'Status', kind: 'status', value: (row) => (row.active ? 'ACTIVE' : 'INACTIVE') },
  ];
  protected readonly link = (row: Product) => ['/products', row.productId];

  protected fetch(search: string, active: string) {
    return this.service.list({ search, active });
  }
}
