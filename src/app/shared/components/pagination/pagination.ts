import { Component, input, output, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface PaginationInfo {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  startItem: number;
  endItem: number;
}

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pagination.html',
  styleUrls: ['./pagination.scss'],
})
export class Pagination {
  currentPage = input.required<number>();
  pageSize = input.required<number>();
  totalItems = input.required<number>();
  maxVisiblePages = input<number>(5);
  pageSizeOptions = input<number[]>([5, 10, 25, 50, 100]);
  showPageSizeSelector = input<boolean>(true);
  showFirstLast = input<boolean>(true);
  showQuickJump = input<boolean>(true);
  loading = input<boolean>(false);

  pageChange = output<number>();
  pageSizeChange = output<number>();
  paginationInfo = output<PaginationInfo>();

  totalPages = computed(() => {
    const total = this.totalItems();
    const size = this.pageSize();
    return total > 0 ? Math.ceil(total / size) : 1;
  });

  startItem = computed(() => {
    const current = this.currentPage();
    const size = this.pageSize();
    const total = this.totalItems();
    const start = (current - 1) * size + 1;
    return total > 0 ? Math.min(start, total) : 0;
  });

  endItem = computed(() => {
    const current = this.currentPage();
    const size = this.pageSize();
    const total = this.totalItems();
    const end = current * size;
    return Math.min(end, total);
  });

  getPageNumbers = computed(() => {
    const total = this.totalPages();
    const current = this.currentPage();
    const maxPages = this.maxVisiblePages();
    const pages: (number | -1)[] = [];

    if (total <= maxPages) {
      for (let i = 1; i <= total; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);

      let start = Math.max(2, current - Math.floor(maxPages / 2));
      let end = Math.min(total - 1, current + Math.floor(maxPages / 2));

      if (current <= 3) {
        end = Math.min(total - 1, maxPages - 1);
      }
      if (current >= total - 2) {
        start = Math.max(2, total - maxPages + 2);
      }

      if (start > 2) {
        pages.push(-1);
      }

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      if (end < total - 1) {
        pages.push(-1);
      }

      if (total > 1) {
        pages.push(total);
      }
    }

    return pages;
  });

  onPageChange(page: number) {
    if (page < 1 || page > this.totalPages() || page === this.currentPage() || this.loading()) {
      return;
    }

    this.pageChange.emit(page);
    this.emitPaginationInfo(page, this.pageSize());
  }

  onPageSizeChange(event: Event) {
    const target = event.target as HTMLSelectElement;
    const newPageSize = parseInt(target.value, 10);

    if (newPageSize === this.pageSize() || this.loading()) {
      return;
    }

    const currentFirstItem = (this.currentPage() - 1) * this.pageSize() + 1;
    const newPage = Math.max(1, Math.ceil(currentFirstItem / newPageSize));

    this.pageSizeChange.emit(newPageSize);

    if (newPage !== this.currentPage()) {
      this.pageChange.emit(newPage);
    }

    this.emitPaginationInfo(newPage, newPageSize);
  }

  jumpToPage(pageInput: string) {
    const page = parseInt(pageInput, 10);
    if (!isNaN(page) && page >= 1 && page <= this.totalPages()) {
      this.onPageChange(page);
      const input = document.getElementById('jumpToPage') as HTMLInputElement;
      if (input) input.value = '';
    }
  }

  private emitPaginationInfo(page: number, pageSize: number) {
    const info: PaginationInfo = {
      currentPage: page,
      pageSize: pageSize,
      totalItems: this.totalItems(),
      totalPages: Math.ceil(this.totalItems() / pageSize),
      startItem: (page - 1) * pageSize + 1,
      endItem: Math.min(page * pageSize, this.totalItems())
    };
    this.paginationInfo.emit(info);
  }
}
