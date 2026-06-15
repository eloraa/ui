export interface Component {
  id: number;
  title: string;
  slug: string;
  brandId: number | null;
  brand: { id: number; name: string; image: string | null } | null;
  images: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateComponentPayload {
  title: string;
  slug: string;
  brandId?: number;
  images?: string[];
  keywords?: number[];
}

export interface CreateComponentResponse {
  success: boolean;
  data: Component;
}

export interface ComponentListFilters {
  page?: number;
  per_page?: number;
  search?: string;
  sort?: 'asc' | 'desc';
}

export interface ComponentListResult {
  data: Component[];
  meta: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

export interface ComponentListResponse extends ComponentListResult {
  success: boolean;
}
