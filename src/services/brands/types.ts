export interface Brand {
  id: number;
  name: string;
  website: string | null;
  image: string | null;
  category: number[];
}

export interface CreateBrandPayload {
  name: string;
  website?: string;
  image: File;
  category: number[];
  keywords?: number[];
}

export interface CreateBrandResponse {
  success: boolean;
  data: Brand;
}
