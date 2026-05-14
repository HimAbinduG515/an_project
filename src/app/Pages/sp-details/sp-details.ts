import { Component, OnInit, inject } from '@angular/core';

import { CommonModule } from '@angular/common';

import { ActivatedRoute, Router } from '@angular/router';

import { ApiService } from '../../services/api';
import { DynamicTable } from '../../Components/dynamic-table/dynamic-table';

@Component({
  selector: 'app-sp-details',
  standalone: true,
  imports: [CommonModule, DynamicTable],
  templateUrl: './sp-details.html',
  styleUrl: './sp-details.css',
})
export class SpDetails implements OnInit {

  private route = inject(ActivatedRoute);

  private router = inject(Router);

  private apiService = inject(ApiService);


  spId!: number;

  spData: any = null;

  loading = false;

  errorMessage = '';

  ngOnInit(): void {

    this.route.params.subscribe(params => {

      this.spId = Number(params['id']);

      this.getSpDetails();

    });

  }
  orderedFields: { key: string; label: string }[] = [
  { key: 'id', label: 'SP ID' },
  { key: 'spName', label: 'SP Name' },
  { key: 'districtName', label: 'District' },
  { key: 'spCoordinates', label: 'Coordinates' }
];

  getSpDetails(): void {

    this.loading = true;

    this.apiService.getSpDetails(this.spId).subscribe({

      next: (response) => {

        this.spData = response?.data || response;

        this.loading = false;

      },

      error: (error) => {

        console.error(error);

        this.errorMessage = 'Failed to load SP details';

        this.loading = false;

      }

    });

  }

  goBack(): void {
    this.router.navigate(['/tables']);
  }

}