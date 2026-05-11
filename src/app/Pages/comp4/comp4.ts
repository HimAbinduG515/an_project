import { Component, OnInit, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ApiService } from '../../services/api';
import { ApiResponse, PricingPlan } from '../../models/interfaces';

@Component({
  selector: 'app-comp4',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './comp4.html',
  styleUrl: './comp4.css',
})
export class Comp4 implements OnInit {
  private apiService = inject(ApiService);
  private platformId = inject(PLATFORM_ID);
  plans: PricingPlan[] = [];

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.getcontent();
    }
  }
  getcontent(){
    this.apiService.getPricingData().subscribe((res: ApiResponse<{ plans: PricingPlan[] }>) => {
       console.log("Data to View",  res.data?.plans);
      this.plans = res.data?.plans || [];
    });
  }
}
