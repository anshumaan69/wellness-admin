const API_BASE = '/api/v1';

export interface User {
  id: string;
  mobileNumber: string;
  email: string | null;
  userType: 'admin' | 'provider' | 'customer';
  fullName: string;
  profilePictureUrl?: string;
}

export interface AnalyticsSummary {
  booking_date: string;
  total_bookings: string | number;
  confirmed_bookings: string | number;
  cancelled_bookings: string | number;
  completed_bookings: string | number;
  total_revenue: string | number;
}

export interface Provider {
  user_id: string;
  provider_type: 'doctor' | 'trainer';
  qualification: string;
  specialization: string;
  experience_years: number;
  fees: string | number;
  is_approved: boolean;
  unique_referral_code?: string;
  full_name?: string;
  mobile_number?: string;
  email?: string;
  created_at?: string;
}

export interface Booking {
  id: string;
  customer_id: string;
  provider_id: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  consultation_type: 'online' | 'offline';
  version: number;
  customer_name?: string;
  provider_name?: string;
  created_at?: string;
}

export interface CmsArticle {
  id: string;
  content_type: 'blog' | 'faq' | 'policy';
  slug: string;
  title: string;
  body: string;
  meta_title?: string;
  meta_description?: string;
  meta_keywords?: string;
  created_at?: string;
  updated_at?: string;
}

export interface HealthService {
  status: 'up' | 'down';
  latencyMs?: number;
  details?: any;
}

export interface SystemHealth {
  status: 'healthy' | 'unhealthy';
  timestamp: string;
  services: {
    database: HealthService;
    redis: HealthService;
    rabbitmq: HealthService;
  };
}

function getAuthHeaders(): HeadersInit {
  const token = typeof window !== 'undefined' ? localStorage.getItem('admin_jwt_token') : null;
  return token ? { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } : { 'Content-Type': 'application/json' };
}

export async function requestOtp(mobileNumber: string) {
  const res = await fetch(`${API_BASE}/auth/otp/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mobileNumber }),
  });
  return res.json();
}

export async function verifyOtp(mobileNumber: string, otp: string) {
  const res = await fetch(`${API_BASE}/auth/otp/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mobileNumber, otp }),
  });
  return res.json();
}

export async function getActiveSession() {
  const res = await fetch(`${API_BASE}/auth/session`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) return null;
  return res.json();
}

export async function getAnalytics(): Promise<AnalyticsSummary[]> {
  const res = await fetch(`${API_BASE}/admin/analytics`, {
    headers: getAuthHeaders(),
  });
  const json = await res.json();
  return json.success ? json.data : [];
}

export async function refreshAnalytics(): Promise<{ success: boolean; message: string }> {
  const res = await fetch(`${API_BASE}/admin/analytics/refresh`, {
    method: 'POST',
    headers: getAuthHeaders(),
  });
  return res.json();
}

export async function exportAnalyticsCSV(): Promise<Blob> {
  const res = await fetch(`${API_BASE}/admin/analytics/export`, {
    headers: getAuthHeaders(),
  });
  return res.blob();
}

export async function getProviders(): Promise<Provider[]> {
  const res = await fetch(`${API_BASE}/providers?all=true`, {
    headers: getAuthHeaders(),
  });
  const json = await res.json();
  if (json.success && json.data) {
    return Array.isArray(json.data) ? json.data : (json.data.providers || []);
  }
  return [];
}

export async function approveProvider(providerId: string) {
  const res = await fetch(`${API_BASE}/admin/providers/${providerId}/approve`, {
    method: 'PUT',
    headers: getAuthHeaders(),
  });
  return res.json();
}

export async function getBookings(): Promise<Booking[]> {
  const res = await fetch(`${API_BASE}/bookings`, {
    headers: getAuthHeaders(),
  });
  const json = await res.json();
  return json.success ? json.data : [];
}

export async function updateBookingStatus(bookingId: string, newStatus: string, version: number) {
  const res = await fetch(`${API_BASE}/bookings/${bookingId}/status`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify({ newStatus, version }),
  });
  return res.json();
}

export async function getCmsArticles(contentType?: string): Promise<CmsArticle[]> {
  const url = contentType ? `${API_BASE}/cms?contentType=${contentType}` : `${API_BASE}/cms`;
  const res = await fetch(url);
  const json = await res.json();
  return json.success ? json.data : [];
}

export async function createCmsArticle(data: Omit<CmsArticle, 'id' | 'created_at' | 'updated_at'>) {
  const res = await fetch(`${API_BASE}/cms`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function updateCmsArticle(id: string, data: Partial<CmsArticle>) {
  const res = await fetch(`${API_BASE}/cms/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function deleteCmsArticle(id: string) {
  const res = await fetch(`${API_BASE}/cms/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  return res.json();
}

export async function getSystemHealth(): Promise<SystemHealth | null> {
  try {
    const res = await fetch('/health');
    if (!res.ok) {
      const text = await res.text();
      try {
        return JSON.parse(text);
      } catch {
        return null;
      }
    }
    return res.json();
  } catch (err) {
    return null;
  }
}

export async function getMetricsText(): Promise<string> {
  try {
    const res = await fetch('/metrics');
    return res.text();
  } catch {
    return '';
  }
}
