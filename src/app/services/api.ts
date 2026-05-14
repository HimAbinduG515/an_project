import { Injectable } from '@angular/core';
import {
  HttpClient,
  HttpHeaders,
} from '@angular/common/http';

import { Observable } from 'rxjs';

import {
  Batch,
  BatchRecord,
  AvailabilityResponse,
  PricingPlan,
  ApiResponse,
} from '../models/interfaces';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private readonly API =
    'https://straddle-parole-register.ngrok-free.dev';

  private headers = new HttpHeaders({
    'ngrok-skip-browser-warning':
      'true',
  });

  constructor(
    private http: HttpClient,
  ) {}

  uploadBatch(file: File): Observable<any> {
    const formData = new FormData();

    formData.append('file', file);

    return this.http.post<any>(
      `${this.API}/batches/upload`,
      formData,
      {
        headers: this.headers,
      },
    );
  }

 getBatches(
  page: number = 1,
  limit: number = 10,
  filters: any = {},
  sortBy: string = '',
  sortOrder: 'ASC' | 'DESC' | '' = '',
): Observable<any> {

  const params:any = {
    page: page.toString(),
    limit: limit.toString(),
  };

  if (sortBy && sortOrder) {
    params.sortBy = sortBy;
    params.sortOrder = sortOrder;
  }

  if (filters.status?.length) {
    params.status = filters.status.join(',');
  }

  if (filters.fileType?.length) {
    params.fileType = filters.fileType.join(',');
  }

  if (
    filters.totalCountOperator &&
    filters.totalCountValue != null
  ) {
    params.totalCountOperator =
      filters.totalCountOperator;

    params.totalCountValue =
      filters.totalCountValue;
  }

  if (filters.createdFrom) {
    params.createdFrom = filters.createdFrom;
  }

  if (filters.createdTo) {
    params.createdTo = filters.createdTo;
  }

  return this.http.get<any>(
    `${this.API}/batches`,
    {
      headers: this.headers,
      params
    }
  );
}

  getSpDetails(
    spRecordId: number,
  ): Observable<any> {
    return this.http.get<any>(
      `${this.API}/sp-records/${spRecordId}`,
      {
        headers: this.headers,
      },
    );
  }

  // BATCH RECORDS
  getBatchRecords(
    batchId: number,
    page: number = 1,
    limit: number = 5,
    sortBy: string = '',
    sortOrder:
      | 'ASC'
      | 'DESC'
      | '' = '',
  ): Observable<any> {
    const params: any = {
      page: page.toString(),
      limit: limit.toString(),
    };

    // SEND SORT ONLY WHEN ACTIVE
    if (sortBy && sortOrder) {
      params.sortBy = sortBy;
      params.sortOrder = sortOrder;
    }

    return this.http.get<any>(
      `${this.API}/batches/${batchId}/records`,
      {
        headers: this.headers,
        params,
      },
    );
  }

  calculateBatchAvailability(
    batchId: number,
    radiusKm: number,
  ): Observable<any> {
    return this.http.post<any>(
      `${this.API}/batches/${batchId}/calculate-sp`,
      { radiusKm },
      {
        headers: this.headers,
      },
    );
  }

  calculateSingleRecord(
    recordId: number,
    radiusKm: number,
  ): Observable<any> {
    return this.http.post<any>(
      `${this.API}/batches/records/${recordId}/calculate-sp`,
      { radiusKm },
      {
        headers: this.headers,
      },
    );
  }

  processBatch(
    batchId: number,
  ): Observable<any> {
    return this.http.post<any>(
      `${this.API}/batches/${batchId}/process`,
      {},
      {
        headers: this.headers,
      },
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
      {
        headers: this.headers,
      },
    );
  }

  // healthCheck(): Observable<any> {
  //   return this.http.get<any>(
  //     `${this.API}`,
  //     {
  //       headers: this.headers,
  //     },
  //   );
  // }

  getPricingData(): Observable<any> {
    return this.http.get<any>(
      'https://dummyjson.com/c/b1bf-086b-4870-9079',
    );
  }
}