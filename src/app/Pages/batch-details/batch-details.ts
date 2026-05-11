import { Component, OnInit, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api';

@Component({
  selector: 'app-batch-details',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './batch-details.html',
  styleUrl: './batch-details.css',
})
export class BatchDetails implements OnInit {
  private route = inject(ActivatedRoute);
  private apiService = inject(ApiService);
  private platformId = inject(PLATFORM_ID);

  batchId: number | null = null;
  records: any[] = [];
  recordColumns: string[] = [];
  fetchingRecords = false;
  calculatingAvailability = false;
  radius = 10;
  loading = false; // Keep for template backward compatibility if needed, but we'll use specific ones
  errorMessage = '';
  calculationResult: any = null;

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.batchId = Number(idParam);
      // Using setTimeout to avoid ExpressionChangedAfterItHasBeenCheckedError
      setTimeout(() => {
        this.fetchRecords();
      }, 0);
    }
  }

  fetchRecords(): void {
    if (!this.batchId) return;

    this.fetchingRecords = true;
    this.apiService.getBatchRecordsById(this.batchId).subscribe({
      next: (response) => {
        // Use the same robust toArray logic or simple data mapping
        const data = response?.data || response?.records || response || [];
        this.records = Array.isArray(data) ? data : [data];

        if (this.records.length > 0) {
          this.recordColumns = Object.keys(this.records[0]).filter(key =>
            !key.startsWith('_') && key !== 'updatedAt' && key !== '__v'
          );
        } else {
          this.recordColumns = [];
        }
        this.fetchingRecords = false;
      },
      error: (err) => {
        console.error('Fetch records error:', err);
        this.errorMessage = 'Failed to load batch records';
        this.fetchingRecords = false;
      }
    });
  }

  checkAvailability(): void {
    if (!this.batchId) return;

    this.calculatingAvailability = true;
    this.calculationResult = null;
    this.errorMessage = '';

    this.apiService.calculateBatchAvailabilityLocal(this.batchId, this.radius).subscribe({
      next: (data) => {
        this.calculationResult = data;
        this.calculatingAvailability = false;
        alert('Availability calculation successful');
      },
      error: (err) => {
        console.error('Calculation error:', err);
        this.errorMessage = 'Failed to calculate availability (Check if localhost:3000 is running)';
        this.calculatingAvailability = false;
      }
    });
  }
}
