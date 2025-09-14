import {Component, signal, inject, input, computed, OnChanges} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule, ReactiveFormsModule, FormGroup, FormBuilder} from '@angular/forms';
import {PaginationConfig, TableConfig} from './model/common-table';
import {DataCard} from '../card/data-card';
import {Pagination} from '../pagination/pagination';
import {Error} from '../error/error';
import {Loader} from '../loader/loader';
import {SessionType, StorageUtil} from '../../../crux/utils/storage.utils';

@Component({
  selector: 'app-common-table',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, DataCard, Pagination, Error, Loader],
  templateUrl: './common-table.html',
  styleUrls: ['./common-table.scss']
})
export class CommonTable implements OnChanges {
  config = input<TableConfig | null>(null);

  viewMode = signal<'table' | 'card'>('table');
  filteredData = signal<any[]>([]);
  paginatedData = signal<any[]>([]);
  pagination = signal<PaginationConfig>({pageSize: 5, pageNumber: 1});
  showFilter = signal<boolean>(false);
  loading = signal<boolean>(false);
  error = signal<string | null>(null);

  filterForm: FormGroup;
  private fb = inject(FormBuilder);

  constructor() {
    this.filterForm = this.fb.group({});
  }

  ngOnChanges() {
    this.initializeComponent();
  }

  initializeComponent() {
    if (this.config()?.filterConfig?.formControls) {
      const controls: { [key: string]: any } = {};
      this.config()!.filterConfig!.formControls!.forEach(control => {
        controls[control.name] = [''];
      });
      this.filterForm = this.fb.group(controls);
    }

    this.pagination.set({
      pageSize: this.config()?.pagination?.pageSize || 5,
      pageNumber: this.config()?.pagination?.pageNumber || 1,
      totalItems: this.config()?.pagination?.totalItems || this.config()?.data?.length || 0
    });

    if (this.config()?.viewMode) {
      this.viewMode.set(this.config()!.viewMode as 'table' | 'card');
    }

    this.loading.set(this.config()?.loading || false);
    this.error.set(this.config()?.error || null);

    this.loadData();
  }

  toggleView() {
    this.viewMode.update(mode => mode === 'table' ? 'card' : 'table');
    StorageUtil.setItem(SessionType.Layout, this.viewMode());
  }

  toggleFilter() {
    this.showFilter.update(show => !show);
  }

  applyFilters() {
    if (!this.config()?.filterConfig) return;

    const filters = this.filterForm.value;
    const filtered = (this.config()?.data || []).filter(item =>
      this.config()!.columns.every(col => {
        const filterValue = filters[col.field];
        if (!filterValue) return true;
        return String(item[col.field]).toLowerCase().includes(String(filterValue).toLowerCase());
      })
    );
    this.filteredData.set(filtered);
    this.updatePagination();
  }

  resetFilters() {
    this.filterForm.reset();
    this.applyFilters();
  }

  loadData() {
    this.filteredData.set(this.config()?.data || []);
    this.pagination.update(current => ({
      ...current,
      totalItems: this.filteredData().length
    }));
    this.updatePagination();
    this.loading.set(false);
    this.error.set(null);
  }

  onPageChange(page: number) {
    this.pagination.update(current => ({...current, pageNumber: page}));
    this.updatePagination();
  }

  onPageSizeChange(newPageSize: number) {
    this.pagination.update(current => ({
      ...current,
      pageSize: newPageSize,
      pageNumber: 1
    }));
    this.updatePagination();
  }

  updatePagination() {
    const start = (this.pagination().pageNumber - 1) * this.pagination().pageSize;
    const end = start + this.pagination().pageSize;
    this.paginatedData.set(this.filteredData().slice(start, end));
  }
}
