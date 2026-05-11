export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface Batch {
  id: number;
  status: string;
  created_at?: string;
  updated_at?: string;
}

export interface BatchRecord {
  id: number;
  batch_id: number;
  latitude: number;
  longitude: number;
  status: string;
  sp_count?: number;
  sp_ids?: number[];
  created_at?: string;
  updated_at?: string;
}

export interface SPRecord {
  id: number;
  sp_name: string;
  district_name: string;
  sp_coordinates: string;
}

export interface AvailabilityResponse {
  sp_count: number;
  latitude: number;
  longitude: number;
  radius: number;
  sp_ids: number[];
  sp_records?: SPRecord[];
}

export interface PricingFeature {
  id: number;
  label: string;
  enabled: boolean;
}

export interface PricingPlan {
  id: number;
  name: string;
  price: number;
  isPopular: boolean;
  buttonLabel: string;
  features: PricingFeature[];
}
