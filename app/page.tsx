"use client";

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import LoginModal from '@/components/LoginModal';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import DashboardView from '@/components/DashboardView';
import ProvidersView from '@/components/ProvidersView';
import BookingsView from '@/components/BookingsView';
import CmsView from '@/components/CmsView';
import DiagnosticsView from '@/components/DiagnosticsView';

import { 
  AnalyticsSummary, 
  Provider, 
  Booking, 
  CmsArticle, 
  SystemHealth,
  getAnalytics,
  getProviders,
  getBookings,
  getCmsArticles,
  getSystemHealth
} from '@/lib/api';

export default function AdminDashboard() {
  const { isAuthenticated, isLoading, toastMessage } = useAuth();
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Dashboard Data States
  const [analytics, setAnalytics] = useState<AnalyticsSummary[]>([]);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [articles, setArticles] = useState<CmsArticle[]>([]);
  const [health, setHealth] = useState<SystemHealth | null>(null);

  const fetchAllData = async () => {
    try {
      const [analyticsData, providersData, bookingsData, cmsData, healthData] = await Promise.all([
        getAnalytics().catch(() => []),
        getProviders().catch(() => []),
        getBookings().catch(() => []),
        getCmsArticles().catch(() => []),
        getSystemHealth().catch(() => null),
      ]);

      setAnalytics(analyticsData);
      setProviders(providersData);
      setBookings(bookingsData);
      setArticles(cmsData);
      setHealth(healthData);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchAllData();
      const interval = setInterval(fetchAllData, 15000); // Polling every 15s
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-400 space-y-4">
        <div className="w-10 h-10 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
        <p className="text-xs font-mono">Initializing Digontom Admin Suite...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginModal />;
  }

  const getHeaderTitles = () => {
    switch (activeTab) {
      case 'providers':
        return { title: 'Providers & Verification', subtitle: 'Manage doctor and trainer applications, credentials and verification status' };
      case 'bookings':
        return { title: 'Bookings & Appointments', subtitle: 'Monitor, confirm, and update customer appointment states with version lock protection' };
      case 'cms':
        return { title: 'Content Management System', subtitle: 'Publish and edit blogs, FAQs, and data privacy policies with SEO optimization' };
      case 'diagnostics':
        return { title: 'System Telemetry & Health', subtitle: 'Inspect microservice dependency health, PostgreSQL pools, and Prometheus scraping stats' };
      default:
        return { title: 'Executive Overview', subtitle: 'Live aggregated analytics, financial metrics, and active provider statistics' };
    }
  };

  const headerInfo = getHeaderTitles();

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex font-sans">
      {/* Toast Alert Banner */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 animate-bounce">
          <div className={`px-4 py-3 rounded-xl shadow-2xl text-xs font-medium border flex items-center gap-2 ${
            toastMessage.type === 'success' ? 'bg-emerald-950/90 border-emerald-500/40 text-emerald-200' :
            toastMessage.type === 'error' ? 'bg-rose-950/90 border-rose-500/40 text-rose-200' :
            'bg-indigo-950/90 border-indigo-500/40 text-indigo-200'
          }`}>
            <span>{toastMessage.text}</span>
          </div>
        </div>
      )}

      {/* Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        healthStatus={health?.status}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <Header
          title={headerInfo.title}
          subtitle={headerInfo.subtitle}
          onRefreshData={fetchAllData}
        />

        <main className="flex-1">
          {activeTab === 'dashboard' && (
            <DashboardView
              analytics={analytics}
              providers={providers}
              bookings={bookings}
              health={health}
              onNavigateTab={setActiveTab}
            />
          )}

          {activeTab === 'providers' && (
            <ProvidersView
              providers={providers}
              onRefresh={fetchAllData}
            />
          )}

          {activeTab === 'bookings' && (
            <BookingsView
              bookings={bookings}
              onRefresh={fetchAllData}
            />
          )}

          {activeTab === 'cms' && (
            <CmsView
              articles={articles}
              onRefresh={fetchAllData}
            />
          )}

          {activeTab === 'diagnostics' && (
            <DiagnosticsView
              health={health}
              onRefreshHealth={fetchAllData}
            />
          )}
        </main>
      </div>
    </div>
  );
}
