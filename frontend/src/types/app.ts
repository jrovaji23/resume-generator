export type SelectOption = {
  label: string;
  value: string | number;
};

export interface Meta {
  current_page: number;
  first_page_url: string | null;
  from: number;
  last_page: number;
  last_page_url: string | null;
  next_page_url: string | null;
  path: string;
  per_page: number;
  prev_page_url: string | null;
  to: number;
  total: number;
}

export type ApiResponse<T> = {
  data: T;
  message?: string;
  meta?: Meta;
};
