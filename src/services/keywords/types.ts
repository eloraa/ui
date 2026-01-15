export interface Keyword {
  id: number;
  value: string;
}

export interface KeywordListFilters {
  page?: number;
  per_page?: number;
  search?: string;
  sort?: 'asc' | 'desc';
}

export interface KeywordListResult {
  data: Keyword[];
  meta: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

export interface KeywordListResponse extends KeywordListResult {
  success: boolean;
}

export interface CreateKeywordPayload {
  value: string;
}

export interface CreateKeywordResponse {
  success: boolean;
  data: Keyword;
}

export interface UpdateKeywordPayload {
  value: string;
}

export interface UpdateKeywordResponse {
  success: boolean;
  data: Keyword;
}

export interface DeleteKeywordResponse {
  success: boolean;
}
