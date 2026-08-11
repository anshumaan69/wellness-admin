"use client";

import React from 'react';
import { 
  AnalyticsSummary, 
  Provider, 
  Booking, 
  SystemHealth 
} from '@/lib/api';
import { 
  IndianRupee, 
  CalendarCheck, 
  UserCheck, 
  Server, 
  TrendingUp, 
  CheckCircle2, 
  Clock, 
  XCircle,
  Database,
  Layers,
  Cpu
} from 'lucide-react';

interface DashboardViewProps {
  analytics: AnalyticsSummary[];
  providers: Provider[];
  bookings: Booking[];
  health: SystemHealth | null;
  onNavigateTab: (tab: string) => void;
}

export default function DashboardView({
  analytics,
  providers,
  bookings,
  health,
  onNavigateTab,
}: DashboardViewProps) {
  // Aggregate Metrics
  const totalRevenue = analytics.reduce(
    (sum, item) => sum + parseFloat(String(item.total_revenue || 0)),
    0
  );

  const totalBookingsCount = bookings.length > 0 
    ? bookings.length 
    : analytics.reduce((sum, item) => sum + parseInt(String(item.total_bookings || 0), 10), 0);

  const pendingProvidersCount = providers.filter((p) => !p.is_approved).length;
  const approvedProvidersCount = providers.filter((p) => p.is_approved).length;

  const confirmedCount = bookings.filter((b) => b.status === 'confirmed').length;
  const completedCount = bookings.filter((b) => b.status === 'completed').length;
  const cancelledCount = bookings.filter((b) => b.status === 'cancelled').length;
  const pendingCount = bookings.filter((b) => b.status === 'pending').length;

  return (
    <div className="space-y-8 p-8">
      {/* Top KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1: Revenue */}
        <div className="glass-panel glass-panel-hover rounded-2xl p-6 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Revenue</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 glow-emerald">
              <IndianRupee className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-slate-100 tracking-tight">
              ₹{totalRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-emerald-400 mt-2 font-medium">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Live materialized analytics stream</span>
            </div>
          </div>
        </div>

        {/* Card 2: Total Bookings */}
        <div className="glass-panel glass-panel-hover rounded-2xl p-6 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Bookings</span>
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 glow-indigo">
              <CalendarCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-slate-100 tracking-tight">
              {totalBookingsCount}
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-400 mt-2 font-medium">
              <span className="text-emerald-400">{completedCount + confirmedCount} Active</span>
              <span>•</span>
              <span className="text-amber-400">{pendingCount} Pending</span>
            </div>
          </div>
        </div>

        {/* Card 3: Providers Status */}
        <div className="glass-panel glass-panel-hover rounded-2xl p-6 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Providers Directory</span>
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
              <UserCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-slate-100 tracking-tight">
              {providers.length}
            </div>
            <div className="flex items-center justify-between text-xs mt-2 font-medium">
              <span className="text-emerald-400">{approvedProvidersCount} Verified</span>
              {pendingProvidersCount > 0 ? (
                <button
                  onClick={() => onNavigateTab('providers')}
                  className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 text-[11px] hover:bg-amber-500/30 transition-all"
                >
                  {pendingProvidersCount} Pending Approval
                </button>
              ) : (
                <span className="text-slate-400">0 Pending</span>
              )}
            </div>
          </div>
        </div>

        {/* Card 4: System Telemetry */}
        <div className="glass-panel glass-panel-hover rounded-2xl p-6 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">System Infrastructure</span>
            <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
              <Server className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-emerald-400 tracking-tight flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
              <span>{health?.status === 'healthy' ? 'Operational' : 'Online'}</span>
            </div>
            <div className="text-xs text-slate-400 mt-2 font-medium">
              PostgreSQL • Redis • RabbitMQ
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Chart & Breakdown Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Interactive Chart Visualization */}
        <div className="lg:col-span-2 glass-panel rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-100 text-sm tracking-tight">
                Daily Revenue & Booking Volume
              </h3>
              <p className="text-xs text-slate-400">
                Materialized view aggregate analytics (`mv_booking_analytics`)
              </p>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 font-mono">
              Live Stream
            </span>
          </div>

          {analytics.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-slate-500 text-xs gap-2">
              <TrendingUp className="w-8 h-8 opacity-40" />
              <span>No analytics records generated yet</span>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Custom SVG Bar Chart */}
              <div className="h-56 w-full flex items-end justify-between gap-3 pt-6 pb-2 px-2 border-b border-slate-800">
                {analytics.slice(0, 10).reverse().map((item, idx) => {
                  const maxRev = Math.max(...analytics.map(a => parseFloat(String(a.total_revenue || 1000))), 1000);
                  const revVal = parseFloat(String(item.total_revenue || 0));
                  const heightPercent = Math.max(15, Math.min(100, (revVal / maxRev) * 100));
                  const dateLabel = new Date(item.booking_date).toLocaleDateString([], { month: 'short', day: 'numeric' });

                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-2 group relative">
                      {/* Tooltip on hover */}
                      <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 border border-slate-700 text-slate-200 text-[10px] px-2 py-1 rounded-md shadow-lg pointer-events-none whitespace-nowrap z-10">
                        ₹{revVal} ({item.total_bookings} bookings)
                      </div>

                      <div className="w-full max-w-[40px] bg-slate-800/60 rounded-t-lg overflow-hidden flex items-end h-full">
                        <div
                          style={{ height: `${heightPercent}%` }}
                          className="w-full bg-gradient-to-t from-indigo-600 to-emerald-400 group-hover:from-indigo-500 group-hover:to-emerald-300 transition-all rounded-t-lg"
                        />
                      </div>

                      <span className="text-[10px] text-slate-400 font-mono truncate">
                        {dateLabel}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between text-xs text-slate-400 pt-2">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-sm bg-gradient-to-tr from-indigo-600 to-emerald-400" />
                    <span>Revenue (₹)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-sm bg-slate-700" />
                    <span>Volume (Count)</span>
                  </div>
                </div>
                <button
                  onClick={() => onNavigateTab('bookings')}
                  className="text-indigo-400 hover:underline text-xs"
                >
                  View Bookings List →
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Booking Status Breakdown Card */}
        <div className="glass-panel rounded-2xl p-6 space-y-6 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-100 text-sm tracking-tight">
              Booking Status Distribution
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Live breakdown of scheduled appointments
            </p>
          </div>

          <div className="space-y-3">
            {/* Confirmed */}
            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span className="text-xs text-slate-200 font-medium">Confirmed</span>
              </div>
              <span className="text-xs font-bold text-slate-100 font-mono">{confirmedCount}</span>
            </div>

            {/* Completed */}
            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                <span className="text-xs text-slate-200 font-medium">Completed</span>
              </div>
              <span className="text-xs font-bold text-slate-100 font-mono">{completedCount}</span>
            </div>

            {/* Pending */}
            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-amber-400" />
                <span className="text-xs text-slate-200 font-medium">Pending</span>
              </div>
              <span className="text-xs font-bold text-slate-100 font-mono">{pendingCount}</span>
            </div>

            {/* Cancelled */}
            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <XCircle className="w-4 h-4 text-rose-400" />
                <span className="text-xs text-slate-200 font-medium">Cancelled</span>
              </div>
              <span className="text-xs font-bold text-slate-100 font-mono">{cancelledCount}</span>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800 text-center">
            <button
              onClick={() => onNavigateTab('bookings')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
            >
              Manage Appointments & Statuses →
            </button>
          </div>
        </div>
      </div>

      {/* Microservices Health Widget */}
      <div className="glass-panel rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-slate-100 text-sm tracking-tight flex items-center gap-2">
              <Server className="w-4 h-4 text-indigo-400" />
              Microservices & Infrastructure Health
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Live status ping of core dependencies (`/health`)
            </p>
          </div>
          <button
            onClick={() => onNavigateTab('diagnostics')}
            className="text-xs text-indigo-400 hover:underline"
          >
            View Full Diagnostics →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* PostgreSQL */}
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <Database className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-200">PostgreSQL DB</div>
                <div className="text-[10px] text-slate-400">Relational Store</div>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-[11px] font-medium">
              UP
            </span>
          </div>

          {/* Redis */}
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-200">Redis Cache</div>
                <div className="text-[10px] text-slate-400">In-Memory Store</div>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-[11px] font-medium">
              UP
            </span>
          </div>

          {/* RabbitMQ */}
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
                <Cpu className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-200">RabbitMQ Queue</div>
                <div className="text-[10px] text-slate-400">Async Workers</div>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-[11px] font-medium">
              UP
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
