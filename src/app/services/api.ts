import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Batch, BatchRecord, AvailabilityResponse, PricingPlan, ApiResponse } from '../models/interfaces';

@Injectable({
  providedIn: 'root',
})
export class ApiService {

  private readonly API = 'https://straddle-parole-register.ngrok-free.dev';

  private headers = new HttpHeaders({
    'ngrok-skip-browser-warning': 'true',
  });

  constructor(private http: HttpClient) { }

  uploadBatch(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post<any>(
      `${this.API}/batches/upload`,
      formData,
      { headers: this.headers }
    );
  }

  getBatches(): Observable<any> {
    return this.http.get<any>(
      `${this.API}/batches`,
      { headers: this.headers }
    );
  }

  getBatchRecords(): Observable<any> {
    return this.http.get<any>(
      `${this.API}/batches/batch-records/all`,
      { headers: this.headers }
    );
  }

  getBatchRecordsById(batchId: number): Observable<any> {
    return this.http.get<any>(
      `${this.API}/batches/${batchId}/records`,
      { headers: this.headers }
    );
  }

  calculateBatchAvailability(batchId: number, radiusKm: number): Observable<any> {
    return this.http.post<any>(
      `${this.API}/batches/${batchId}/calculate-sp`,
      { radiusKm },
      { headers: this.headers }
    );
  }

  calculateSingleRecord(recordId: number, radiusKm: number): Observable<any> {
    return this.http.post<any>(
      `${this.API}/batches/records/${recordId}/calculate-sp`,
      { radiusKm },
      { headers: this.headers }
    );
  }

  spAvailability(body: {
    latitude: number;
    longitude: number;
    radius: number;
  }): Observable<any> {
    return this.http.post<any>(
      `${this.API}/sp-records/availability`,
      body,
      { headers: this.headers }
    );
  }

  calculateBatchAvailabilityLocal(batchId: number, radiusKm: number = 10): Observable<any> {
    return this.http.post<any>(
      `${this.API}/batches/${batchId}/calculate-sp`,
      { radiusKm },
      { headers: this.headers }
    );
  }

  healthCheck(): Observable<any> {
    return this.http.get<any>(`${this.API}/batches`, { headers: this.headers });
  }

  getPricingData(): Observable<any> {
    return this.http.get<any>('https://dummyjson.com/c/b1bf-086b-4870-9079');
  }
}