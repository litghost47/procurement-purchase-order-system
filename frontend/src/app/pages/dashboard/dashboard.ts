import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { errorMessage } from '../../core/api-error';
import { DashboardService } from '../../core/dashboard.service';
import { Dashboard, RequisitionStatus } from '../../core/models';
import { statusLabel } from '../../core/status-labels';
import { PageState } from '../../shared/page-state';

@Component({
  selector: 'app-dashboard',
  imports: [CurrencyPipe, DatePipe, RouterLink, PageState],
  templateUrl: './dashboard.html',
})
export class DashboardPage implements OnInit {
  private readonly service = inject(DashboardService);

  protected readonly data = signal<Dashboard | null>(null);
  protected readonly error = signal<string | null>(null);

  protected readonly stages = computed(() => {
    const counts = this.data()?.requisitionsByStatus;
    if (!counts) {
      return [];
    }
    const entries = Object.entries(counts) as [RequisitionStatus, number][];
    const highest = Math.max(1, ...entries.map(([, count]) => count));
    return entries.map(([status, count]) => ({
      label: statusLabel(status),
      count,
      width: (count / highest) * 100,
    }));
  });

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.error.set(null);
    this.service.get().subscribe({
      next: (data) => this.data.set(data),
      error: (error: unknown) => this.error.set(errorMessage(error)),
    });
  }
}
