"use client";

import React, { useState, useEffect } from 'react';
import { RefreshCw, Download, Bell, Activity, Clock } from 'lucide-react';
import { refreshAnalytics, exportAnalyticsCSV } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

interface HeaderProps {
  title: string;
  subtitle: string;
  onRefreshData?: () => void;
}

export default function Header({ title, subtitle, onRefreshData }: HeaderProps) {
  const { toast } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [timeString, setTimeString] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeString(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleConcurrentRefresh = async () => {
    setRefreshing(true);
    try {
      const res = await refreshAnalytics();
      if (res.success) {
        toast('Materialized View analytics refreshed concurrently!', 'success');
        if (onRefreshData) onRefreshData();
      } else {
        toast(res.message || 'Failed to refresh analytics', 'error');
      }
    } catch (err: any) {
      toast('Failed to trigger background refresh', 'error');
    } finally {
      setRefreshing(false);
    }
  };

  const handleCsvExport = async () => {
    setExporting(true);
    try {
      const blob = await exportAnalyticsCSV();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bookings_analytics_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast('CSV Export downloaded successfully!', 'success');
    } catch (err: any) {
      toast('Export failed', 'error');
    } finally {
      setExporting(false);
    }
  };

  return (
    <header className="glass-panel border-b border-slate-800/80 px-8 py-4 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-20">
      <div>
        <h1 className="text-xl font-bold text-slate-100 tracking-tight">{title}</h1>
        <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
      </div>

      <div className="flex items-center gap-3">
        {/* Real-time Clock */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-300 text-xs font-mono">
          <Clock className="w-3.5 h-3.5 text-indigo-400" />
          <span>{timeString || '00:00:00'}</span>
        </div>

        {/* Quick Action: Concurrent Refresh */}
        <button
          onClick={handleConcurrentRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/60 text-slate-200 text-xs font-medium transition-all shadow-sm disabled:opacity-50"
          title="Concurrently refresh database materialized view"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-indigo-400 ${refreshing ? 'animate-spin' : ''}`} />
          <span>{refreshing ? 'Refreshing...' : 'Refresh Analytics'}</span>
        </button>

        {/* Quick Action: CSV Export */}
        <button
          onClick={handleCsvExport}
          disabled={exporting}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 text-white text-xs font-medium transition-all shadow-lg shadow-indigo-600/20 disabled:opacity-50"
          title="Download revenue & booking CSV report"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{exporting ? 'Exporting...' : 'Export CSV'}</span>
        </button>
      </div>
    </header>
  );
}
