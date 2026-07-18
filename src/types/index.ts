export type PaginationParams = {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
};

export type PaginatedResult<T> = {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
};

export type ApiResponse<T = unknown> = {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
};

export type SearchParams = {
  query?: string;
  filters?: Record<string, string | string[] | undefined>;
  dateFrom?: string;
  dateTo?: string;
};

export type SelectOption = {
  label: string;
  value: string;
  disabled?: boolean;
};

export type NavItem = {
  label: string;
  href: string;
  icon?: string;
  children?: NavItem[];
  badge?: number;
  roles?: string[];
};

export type Breadcrumb = {
  label: string;
  href?: string;
};

export type FilterConfig = {
  key: string;
  label: string;
  type: 'text' | 'select' | 'date' | 'dateRange' | 'number' | 'boolean';
  options?: SelectOption[];
  placeholder?: string;
};

export type ColumnConfig = {
  key: string;
  label: string;
  sortable?: boolean;
  filterable?: boolean;
  hidden?: boolean;
  width?: string;
  render?: (value: unknown, row: Record<string, unknown>) => React.ReactNode;
};

export type OperationStats = {
  total: number;
  byPhase: Record<string, number>;
  byStatus: Record<string, number>;
  volumeDelivered: number;
  revenue: number;
  incidents: number;
  completionRate: number;
};

export type DashboardMetrics = {
  activeOperations: number;
  pendingApprovals: number;
  certificatesExpiring: number;
  openIncidents: number;
  monthlyVolume: number;
  monthlyRevenue: number;
  vesselUtilization: number;
  crewOnDuty: number;
};
