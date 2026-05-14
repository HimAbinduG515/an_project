import {
  Component,
  ElementRef,
  OnInit,
  ViewChild,
  ChangeDetectorRef,
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

import { ApiService } from '../../services/api';
import {
  DynamicTable,
  SortEvent,
  PageEvent,
} from '../../Components/dynamic-table/dynamic-table';

interface BatchMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  sortBy: string;
  sortOrder: 'ASC' | 'DESC' | '';
  allowedSortColumns: string[];
}

@Component({
  selector: 'app-tables',
  standalone: true,
  imports: [CommonModule, FormsModule, DynamicTable, RouterModule],
  templateUrl: './tables.html',
  styleUrl: './tables.css',
})
export class Tables implements OnInit {
  @ViewChild('fileUpload') fileUploadRef!: ElementRef<HTMLInputElement>;

  activeTab: 'batches' | 'sp-records' = 'batches';

  showUploadModal = false;
  selectedFile: File | null = null;
  isDragging = false;

  batches: any[] = [];
  batchColumns: string[] = [];

  batchPage = 1;
  batchPageSize = 5;
  batchTotalItems = 0;
  batchTotalPages = 1;

  batchSortBy = '';
  batchSortOrder: 'ASC' | 'DESC' | '' = '';

  batchAllowedSortColumns: string[] = [];

  spColumns: string[] = [
    'id',
    'sp_name',
    'district_name',
    'sp_coordinates',
    'actions',
  ];

  latitude: number | null = 0.0;
  longitude: number | null = 0.0;
  radius = 0;
  availabilityResponse: any = null;
  visibleIdsCount = 59;

  loading = false;
  errorMessage = '';
  connectionStatus: 'checking' | 'connected' | 'disconnected' =
    'disconnected';
filters = {
  status: [],
  fileType: [],
  totalCountOperator: '',
  totalCountValue: null,
  createdFrom: '',
  createdTo: '',
};

statusOptions = [
 'pending',
 'success',
 'error'
];

fileTypeOptions = [
 'csv',
 'xlsx',
 'xls'
];

countOperators = [
 {label:'>',value:'greaterThan'},
 {label:'<',value:'lessThan'},
 {label:'=',value:'equalTo'},
];

  constructor(
    private apiService: ApiService,
    private cdr: ChangeDetectorRef,
    private router: Router,
  ) {}

  ngOnInit(): void {
    if (this.router.url.includes('sp-records')) {
      this.activeTab = 'sp-records';
    } else {
      this.activeTab = 'batches';
      this.fetchBatches();
    }
  }

  fetchBatches(): void {
    this.loading = true;
    this.errorMessage = '';

   this.apiService.getBatches(
 this.batchPage,
 this.batchPageSize,
 this.filters,
 this.batchSortBy,
 this.batchSortOrder
)
      .subscribe({
        next: response => {
          const raw =
            response?.data ??
            response?.batches ??
            response?.results ??
            response ??
            [];

          this.batches = Array.isArray(raw) ? raw : raw ? [raw] : [];

          const meta: BatchMeta | undefined = response?.meta;

          if (meta) {
            this.batchPage = meta.page;
            this.batchTotalItems = meta.total;
            this.batchTotalPages = meta.totalPages;
            this.batchPageSize = meta.limit;
            this.batchAllowedSortColumns = meta.allowedSortColumns ?? [];
          }

          if (this.batches.length > 0 && this.batchColumns.length === 0) {
            this.batchColumns = Object.keys(this.batches[0]).filter(
              key =>
                !key.startsWith('_') &&
                key !== '__v' &&
                key !== 'updatedAt',
            );

            if (!this.batchColumns.includes('actions')) {
              this.batchColumns.push('actions');
            }
          }

          setTimeout(() => {
            this.loading = false;
            this.cdr.detectChanges();
          });
        },

        error: err => {
          console.error(err);
          this.errorMessage = `Could not connect to backend (${
            err.status || 'network error'
          })`;

          setTimeout(() => {
            this.loading = false;
            this.cdr.detectChanges();
          });
        },
      });
  }

  onBatchPageChange(event: PageEvent): void {
    this.batchPage = event.page;
    this.fetchBatches();
  }

  onBatchPageSizeChange(size: number): void {
    this.batchPageSize = size;
    this.batchPage = 1;
    this.fetchBatches();
  }

  onBatchSortChange(event: SortEvent): void {
    this.batchSortBy = event.sortBy;
    this.batchSortOrder = event.sortOrder;
    this.batchPage = 1;
    this.fetchBatches();
  }

  switchTab(tab: 'batches' | 'sp-records'): void {
    this.activeTab = tab;

    if (tab === 'batches') {
      this.fetchBatches();
    } else {
      this.availabilityResponse = null;
    }
  }

  openUploadModal(): void {
    this.showUploadModal = true;
    this.selectedFile = null;
    this.errorMessage = '';
  }

  closeUploadModal(): void {
    this.showUploadModal = false;
    this.selectedFile = null;
    this.isDragging = false;
  }

  triggerUpload(): void {
    this.fileUploadRef.nativeElement.click();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (file) {
      this.selectedFile = file;
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;

    const file = event.dataTransfer?.files?.[0];

    if (file) {
      this.selectedFile = file;
    }
  }

  confirmUpload(): void {
    if (!this.selectedFile) return;

    this.loading = true;
    this.errorMessage = '';

    this.apiService.uploadBatch(this.selectedFile).subscribe({
      next: () => {
        alert('Batch uploaded successfully');
        this.closeUploadModal();
        this.batchPage = 1;
        this.batchColumns = [];
        this.fetchBatches();
      },

      error: error => {
        console.error(error);
        this.errorMessage =
          error.error?.message || error.message || 'Batch upload failed';

        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  viewBatch(batchId: number): void {
    this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
      this.router.navigate(['/batch', batchId]);
    });
  }

  viewSp(spId: number): void {
    this.router.navigate(['/sp', spId]);
  }

  processBatch(batchId: number): void {
    this.loading = true;

    this.apiService.processBatch(batchId).subscribe({
      next: response => {
        console.log(response);
        alert('Batch processed successfully');
        this.fetchBatches();
      },

      error: error => {
        console.error(error);
        this.errorMessage = error.error?.message || 'Failed to process batch';
        this.loading = false;
      },
    });
  }

  processSp(spId: number): void {
    alert(`Processing SP record #${spId}...`);
  }

  searchAvailability(): void {
    if (this.latitude === null || this.longitude === null) {
      alert('Please enter latitude, longitude and radius');
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.availabilityResponse = null;
    this.visibleIdsCount = 59;

    this.apiService
      .spAvailability({
        latitude: Number(this.latitude),
        longitude: Number(this.longitude),
        radius: Number(this.radius),
      })
      .subscribe({
        next: data => {
          this.availabilityResponse = data?.data || data || null;

          setTimeout(() => {
            this.loading = false;
            this.cdr.detectChanges();
          });
        },

        error: error => {
          console.error(error);
          this.errorMessage =
            error.error?.message ||
            error.message ||
            'Failed to fetch SP availability';

          setTimeout(() => {
            this.loading = false;
            this.cdr.detectChanges();
          });
        },
      });
  }

  showMoreIds(): void {
    this.visibleIdsCount = this.availabilityResponse?.sp_ids?.length || 0;
  }

  showLessIds(): void {
    this.visibleIdsCount = 59;
  }

  formatHeader(col: string): string {
    if (!col) return '';

    return col
      .replace(/_/g, ' ')
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .trim();
  }
}