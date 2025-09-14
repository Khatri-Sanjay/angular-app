import { FormGroup } from "@angular/forms";

export interface ColumnDefinition {
  field: string;
  header: string;
  actions?: { label: string; action: (item: any, value: any) => void }[];
}

export interface FormFieldConfig {
  name: string;
  label: string;
  type: 'text' | 'number' | 'select';
  options?: { value: any; label: string }[];
}

export interface PaginationConfig {
  pageSize: number;
  pageNumber: number;
  totalItems?: number;
}

export interface TableConfig {
  title?: string;
  tableId?: string;
  viewMode?: 'table' | 'card';
  columns: ColumnDefinition[];
  data?: any[];
  dataAccessor?: (response: any) => { data: any[] };
  filterConfig?: {
    formControls?: FormFieldConfig[];
  };
  pagination?: PaginationConfig;
  loading?: boolean;
  error?: string | null;
}
