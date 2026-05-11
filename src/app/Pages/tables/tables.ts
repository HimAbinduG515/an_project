import { Component, ElementRef, OnInit, ViewChild, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api';
import { Router } from '@angular/router';

@Component({
  selector: 'app-tables',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './tables.html',
  styleUrl: './tables.css',
})
export class Tables implements OnInit {

  @ViewChild('fileUpload')
  fileUploadRef!: ElementRef<HTMLInputElement>;

  activeTab: 'batches' | 'sp-records' = 'batches';

  showUploadModal = false;
  selectedFile: File | null = null;
  isDragging = false;

  batches: any[] = [];
  batchColumns: string[] = [];

  latitude: number | null = null;
  longitude: number | null = null;
  radius = 10;
  availabilityResponse: any = null;
  spIdRows: any[][] = [];

  loading = false;
  errorMessage = '';
  connectionStatus: 'checking' | 'connected' | 'disconnected' = 'disconnected';


  constructor(
    private apiService: ApiService,
    private cdr: ChangeDetectorRef,
    private router: Router
  ) { }

  ngOnInit(): void {
    setTimeout(() => {
      this.fetchData();
    }, 0);
  }

  private toArray(data: any): any[] {
    if (Array.isArray(data)) return data;
    if (data?.data && Array.isArray(data.data)) return data.data;
    if (data?.batches && Array.isArray(data.batches)) return data.batches;
    if (data?.records && Array.isArray(data.records)) return data.records;
    if (data?.results && Array.isArray(data.results)) return data.results;

    if (data && typeof data === 'object' && !Array.isArray(data)) {
      return [data];
    }
    return [];
  }

  fetchData(): void {
    this.checkConnection();
    this.loading = true;
    this.errorMessage = '';

    this.apiService.getBatches().subscribe({
      next: (response) => {
        this.batches = this.toArray(response);
        if (this.batches.length > 0) {
          this.batchColumns = Object.keys(this.batches[0]).filter(key =>
            !key.startsWith('_') && key !== 'updatedAt' && key !== '__v'
          );
        } else {
          this.batchColumns = [];
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('Batches fetch error:', err);
        this.errorMessage = `Could not connect to backend (${err.status || 'network error'})`;
        this.loading = false;
      }
    });
  }

  switchTab(tab: 'batches' | 'sp-records'): void {
    this.activeTab = tab;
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

    this.errorMessage = '';
    this.loading = true;

    this.apiService.uploadBatch(this.selectedFile).subscribe({
      next: () => {
        alert('Batch uploaded successfully');
        this.closeUploadModal();
        this.fetchData();
      },
      error: (error) => {
        console.error(error);
        this.errorMessage = error.error?.message || error.message || 'Batch upload failed';
        this.loading = false;
      },
    });
  }

  viewBatch(batchId: number): void {
    this.router.navigate(['/batch', batchId]);
  }

  searchAvailability(): void {
    if (this.latitude === null || this.longitude === null || !this.radius) {
      alert('Please enter latitude, longitude and radius');
      return;
    }

    this.errorMessage = '';
    this.loading = true;
    this.availabilityResponse = null;
    this.spIdRows = [];

    this.apiService
      .spAvailability({
        latitude: Number(this.latitude),
        longitude: Number(this.longitude),
        radius: Number(this.radius),
      })
      .subscribe({
        next: (data) => {
          this.availabilityResponse = data?.data || data || null;
          const ids = this.availabilityResponse?.sp_ids || [];
          this.spIdRows = this.groupIds(ids, 10);
          this.loading = false;
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = error.error?.message || error.message || 'Failed to fetch SP availability';
          this.loading = false;
        },
      });
  }

  checkConnection(): void {
    this.connectionStatus = 'checking';
    this.cdr.detectChanges();

    const safetyTimeout = setTimeout(() => {
      if (this.connectionStatus === 'checking') {
        this.connectionStatus = 'disconnected';
        this.cdr.detectChanges();
      }
    }, 5000);

    this.apiService.healthCheck().subscribe({
      next: () => {
        clearTimeout(safetyTimeout);
        this.connectionStatus = 'connected';
        this.cdr.detectChanges();
      },
      error: (err) => {
        clearTimeout(safetyTimeout);
        console.error('Connection health check failed:', err);
        this.connectionStatus = 'disconnected';
        this.cdr.detectChanges();
      }
    });
  }

  private groupIds(ids: any[], size: number): any[][] {
    const result: any[][] = [];
    if (!ids) return result;
    for (let i = 0; i < ids.length; i += size) {
      result.push(ids.slice(i, i + size));
    }
    return result;
  }
}