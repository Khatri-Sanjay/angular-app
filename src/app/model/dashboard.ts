export interface DashboardStats {
  totalUsers: number;
  totalCompanies: number;
  avgUsersPerCompany: number;
  topCompany: string;
}

export interface ChartData {
  name: string;
  value: number;
}

export interface LocationData {
  city: string;
  count: number;
  lat: number;
  lng: number;
}
