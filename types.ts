export interface Shop {
  id: string;
  owner_id: string;
  owner_name: string;
  owner_email: string;
  name: string;
  subdomain?: string;
  category: string;
  description: string;
  logo_url: string;
  banner_url: string;
  theme_color: string;
  tagline?: string;
  address: string;
  phone: string;
  is_active: boolean;
  created_at: string;
  revenue: number;
  orders: number;
  customers: number;
  verification_status?: "unverified" | "agreement_sent" | "signed" | "verified" | "rejected" | "active";
  agreement_type?: string;
  agreement_sent_at?: string;
  agreement_signed_at?: string;
  feature_flags: {
    video: boolean;
    analytics: boolean;
    messaging: boolean;
    notifications: boolean;
    [key: string]: boolean;
  };
}

export interface Video {
  id: string;
  shop_id: string;
  shop_name: string;
  title: string;
  url: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
  owner_name: string;
}

export interface Message {
  id: string;
  sender_id: string;
  recipient_id: string;
  message: string;
  type: "superadmin" | "owner";
  read: boolean;
  created_at: string;
}

export interface Notification {
  id: string;
  recipient_id: string;
  recipient_name: string;
  title: string;
  body: string;
  created_at: string;
  recipient_count: number;
  status: "sent" | "failed";
}

export interface GlobalMetrics {
  totalActiveShops: number;
  totalInactiveShops: number;
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  pendingVideosCount: number;
  revenueThisMonth: number;
  revenueThisWeek: number;
  pendingShopVerifications: number;
}

export interface RevenueTrendPoint {
  date: string;
  amount: number;
}

export interface TrafficSource {
  name: string;
  value: number;
  percentage: number;
}

export interface OrderStatusDistribution {
  status: string;
  count: number;
}

export interface DashboardResponse {
  metrics: GlobalMetrics;
  revenueTrend: RevenueTrendPoint[];
  ordersByStatus: OrderStatusDistribution[];
  trafficSources: TrafficSource[];
  topShops: Shop[];
}

export type BackendMode = "demo" | "live";
