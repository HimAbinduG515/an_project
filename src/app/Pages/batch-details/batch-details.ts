import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef,
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api';
import {
  DynamicTable,
  SortEvent,
  PageEvent,
} from '../../Components/dynamic-table/dynamic-table';

interface RecordMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  sortBy: string;
  sortOrder: 'ASC' | 'DESC' | '';
  allowedSortColumns: string[];
}

@Component({
  selector: 'app-batch-details',
  standalone: true,
  imports: [CommonModule, DynamicTable, FormsModule],
  templateUrl: './batch-details.html',
  styleUrl: './batch-details.css',
})
export class BatchDetails implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private apiService = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);

  batchId!: number;

  records: any[] = [];
  recordColumns: string[] = [
    'id',
    'batchId',
    'deliverName',
    'districtName',
    'dCoordinates',
    'sellerPersonCount',
  ];

  availabilityResponse: any = null;

  loading = false;
  availabilityLoading = false;

  errorMessage = '';

  currentPage = 1;
  pageSize = 5;
  totalPages = 1;
  totalRecords = 0;

  sortBy = '';
  sortOrder: 'ASC' | 'DESC' | '' = '';

  allowedSortColumns: string[] = [
    'id',
    'batchId',
    'deliverName',
    'districtName',
    'dCoordinates',
    'sellerPersonCount',
  ];

  columnLabels: Record<string, string> = {
    id: 'ID',
    batchId: 'Batch ID',
    deliverName: 'Delivery Name',
    districtName: 'District Name',
    dCoordinates: 'Coordinates',
    sellerPersonCount: 'Seller Person Count',
  };
  

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.batchId = Number(params['id']);
      this.currentPage = 1;
      this.fetchRecords();
    });
  }

  fetchRecords(): void {
    this.loading = true;
    this.errorMessage = '';

    this.apiService
      .getBatchRecords(
        this.batchId,
        this.currentPage,
        this.pageSize,
        this.sortBy,
        this.sortOrder,
      )
      .subscribe({
        next: response => {
          const data = Array.isArray(response?.data)
            ? response.data
            : [];

          this.records = [...data];

          this.recordColumns =
            this.records.length > 0
              ? Object.keys(this.records[0]).filter(
                  key => key !== 'recordKey',
                )
              : [
                  'id',
                  'batchId',
                  'deliverName',
                  'districtName',
                  'dCoordinates',
                  'sellerPersonCount',
                ];

          const meta: RecordMeta | undefined = response?.meta;

          if (meta) {
            this.currentPage = meta.page;
            this.pageSize = meta.limit;
            this.totalPages = meta.totalPages;
            this.totalRecords = meta.total;

            if (this.sortBy && this.sortOrder) {
              this.sortBy = meta.sortBy || '';
              this.sortOrder = meta.sortOrder || '';
            }

            this.allowedSortColumns =
              meta.allowedSortColumns?.length
                ? meta.allowedSortColumns.filter(
                    col => col !== 'recordKey',
                  )
                : [
                    'id',
                    'batchId',
                    'deliverName',
                    'districtName',
                    'dCoordinates',
                    'sellerPersonCount',
                  ];
          }

          this.loading = false;
          this.cdr.detectChanges();
        },

        error: error => {
          console.error(error);
          this.errorMessage = 'Failed to load batch records';
          this.loading = false;
          this.cdr.detectChanges();
        },
      });
  }

  onPageChange(event: PageEvent): void {
    this.currentPage = event.page;
    this.fetchRecords();
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.currentPage = 1;
    this.fetchRecords();
  }

  onSortChange(event: SortEvent): void {
    this.sortBy = event.sortBy;
    this.sortOrder = event.sortOrder;
    this.currentPage = 1;
    this.fetchRecords();
  }

  goBack(): void {
    this.router.navigate(['/tables']);
  }

  checkAvailability(): void {
    this.availabilityLoading = true;

    this.apiService
      .calculateBatchAvailability(this.batchId, 10)
      .subscribe({
        next: response => {
          this.availabilityResponse = response?.data || response;
          this.availabilityLoading = false;
          this.fetchRecords();
          this.cdr.detectChanges();
        },

        error: error => {
          console.error(error);
          this.errorMessage = 'Failed to calculate availability';
          this.availabilityLoading = false;
          this.cdr.detectChanges();
        },
      });
  }
}