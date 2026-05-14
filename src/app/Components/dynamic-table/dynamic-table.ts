import {
  Component,
  Input,
  Output,
  EventEmitter,
  ContentChild,
  TemplateRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

export interface SortEvent {
  sortBy: string;
  sortOrder: 'ASC' | 'DESC' | '';
}

export interface PageEvent {
  page: number;
}

@Component({
  selector: 'app-dynamic-table',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dynamic-table.html',
  styleUrl: './dynamic-table.css',
})
export class DynamicTable {
  @Input() data: any[] = [];

  @Input() columns: string[] = [];

  @Input() columnLabels: Record<string, string> = {};

  @Input() clickableRows = false;

  @Input() showLayout = true;

  @Input() pageSize = 10;

  @Input() serverSide = false;

  @Input() currentPageServer = 1;

  @Input() totalPagesServer = 1;

  @Input() totalItemsServer = 0;

  // NEUTRAL SORTING
  @Input() sortBy = '';

  @Input()
  sortOrder: 'ASC' | 'DESC' | '' = '';

  @Input()
  pageSizeOptions: number[] = [5, 10, 25, 50];

  @Input()
  sortableColumns: string[] = [];

  @Output()
  rowClick = new EventEmitter<any>();

  @Output()
  actionClick = new EventEmitter<{
    action: string;
    item: any;
  }>();

  @Output()
  pageChange = new EventEmitter<PageEvent>();

  @Output()
  sortChange = new EventEmitter<SortEvent>();

  @Output()
  pageSizeChange = new EventEmitter<number>();

  @ContentChild('cellTemplate')
  cellTemplate?: TemplateRef<any>;

  currentPage = 1;

  get totalPages(): number {
    if (this.serverSide) {
      return this.totalPagesServer;
    }

    return Math.ceil(
      this.data.length / this.pageSize,
    );
  }

  get totalPagesArray(): number[] {
    return Array(this.totalPages)
      .fill(0)
      .map((_, i) => i + 1);
  }

  get activePage(): number {
    return this.serverSide
      ? this.currentPageServer
      : this.currentPage;
  }

  get paginatedData(): any[] {
    if (this.serverSide) {
      return this.data;
    }

    const start =
      (this.currentPage - 1) * this.pageSize;

    return this.data.slice(
      start,
      start + this.pageSize,
    );
  }

  get startIndex(): number {
    if (this.totalCount === 0) {
      return 0;
    }

    if (this.serverSide) {
      return (
        (this.currentPageServer - 1) *
          this.pageSize +
        1
      );
    }

    return (
      (this.currentPage - 1) *
        this.pageSize +
      1
    );
  }

  get endIndex(): number {
    if (this.serverSide) {
      return Math.min(
        this.currentPageServer *
          this.pageSize,
        this.totalItemsServer,
      );
    }

    return Math.min(
      this.currentPage * this.pageSize,
      this.data.length,
    );
  }

  get totalCount(): number {
    return this.serverSide
      ? this.totalItemsServer
      : this.data.length;
  }

  get showPagination(): boolean {
    if (this.serverSide) {
      return this.totalPagesServer > 1;
    }

    return (
      this.data.length > this.pageSize
    );
  }

  formatHeader(col: string): string {
    if (this.columnLabels[col]) {
      return this.columnLabels[col];
    }

    return col
      .replace(/_/g, ' ')
      .replace(
        /([a-z])([A-Z])/g,
        '$1 $2',
      )
      .trim();
  }

  isSortable(col: string): boolean {
    if (!this.serverSide) {
      return false;
    }

    if (col === 'actions') {
      return false;
    }

    return this.sortableColumns.includes(
      col,
    );
  }

  // SORT ICONS
  getSortIcon(col: string): string {
    if (!this.isSortable(col)) {
      return '';
    }

    // NEUTRAL
    if (
      this.sortBy !== col ||
      !this.sortOrder
    ) {
      return '↕';
    }

    // ASC
    if (this.sortOrder === 'ASC') {
      return '↑';
    }

    // DESC
    return '↓';
  }

  // NEUTRAL → ASC → DESC → NEUTRAL
  onHeaderClick(col: string): void {
    if (!this.isSortable(col)) {
      return;
    }

    let newSortBy = col;

    let newOrder:
      | 'ASC'
      | 'DESC'
      | '' = 'ASC';

    // FIRST CLICK
    if (this.sortBy !== col) {
      newOrder = 'ASC';
    }

    // SECOND CLICK
    else if (
      this.sortOrder === 'ASC'
    ) {
      newOrder = 'DESC';
    }

    // THIRD CLICK
    else if (
      this.sortOrder === 'DESC'
    ) {
      newOrder = '';
      newSortBy = '';
    }

    // AGAIN ASC
    else {
      newOrder = 'ASC';
    }

    this.sortChange.emit({
      sortBy: newSortBy,
      sortOrder: newOrder,
    });
  }

  goToPage(page: number): void {
    if (
      page < 1 ||
      page > this.totalPages
    ) {
      return;
    }

    if (this.serverSide) {
      if (
        page !==
        this.currentPageServer
      ) {
        this.pageChange.emit({
          page,
        });
      }
    } else {
      this.currentPage = page;
    }
  }

  onPageSizeChange(event: Event): void {
    const target =
      event.target as HTMLSelectElement;

    const size = Number(target.value);

    this.pageSize = size;

    this.currentPage = 1;

    if (this.serverSide) {
      this.pageChange.emit({
        page: 1,
      });
    }

    this.pageSizeChange.emit(size);
  }

  nextPage(): void {
    this.goToPage(
      this.activePage + 1,
    );
  }

  previousPage(): void {
    this.goToPage(
      this.activePage - 1,
    );
  }

  onRowClick(item: any): void {
    if (this.clickableRows) {
      this.rowClick.emit(item);
    }
  }
}