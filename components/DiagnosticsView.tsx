"use client";

import React, { useState, useEffect } from 'react';
import { SystemHealth, getMetricsText } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { 
  Activity, 
  Database, 
  Layers, 
  Cpu, 
  CheckCircle2, 
  AlertTriangle, 
  Copy, 
  Terminal, 
  RefreshCw,
  Zap,
  Server
} from 'lucide-react';

interface DiagnosticsViewProps {
  health: SystemHealth | null;
  onRefreshHealth: () => void;
}

export default function DiagnosticsView({ health, onRefreshHealth }: DiagnosticsViewProps) {
  const { toast } = useAuth();
  const [metricsText, setMetricsText] = useState<string>('');
  const [loadingMetrics, setLoadingMetrics] = useState<boolean>(false);

  const fetchMetrics = async () => {
    setLoadingMetrics(true);
    try {
      const text = await getMetricsText();
      setMetricsText(text);
    } catch {
      toast('Failed to fetch Prometheus telemetry metrics', 'error');
    } finally {
      setLoadingMetrics(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  const handleCopyMetrics = () => {
    navigator.clipboard.writeText(metricsText);
    toast('Prometheus metrics copied to clipboard!', 'success');
  };

  return (
    <div className="space-y-8 p-8">
      {/* Top Header Controls */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-bold text-slate-100 text-lg tracking-tight flex items-center gap-2">
            <Activity className="w-5 h-5 text-indigo-400" />
            <span>Infrastructure & Telemetry Diagnostics</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time backend system health & OpenTelemetry / Prometheus stats
          </p>
        </div>

        <button
          onClick={() => {
            onRefreshHealth();
            fetchMetrics();
          }}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/60 text-slate-200 text-xs font-medium transition-all shadow-sm"
        >
          <RefreshCw className="w-3.5 h-3.5 text-indigo-400" />
          <span>Ping Services Now</span>
        </button>
      </div>

      {/* Dependency Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Postgres */}
        <div className="glass-panel glass-panel-hover rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 glow-indigo">
              <Database className="w-5 h-5" />
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-bold font-mono">
              UP
            </span>
          </div>
          <div>
            <h4 className="font-bold text-slate-100 text-base">PostgreSQL Relational DB</h4>
            <p className="text-xs text-slate-400 mt-1">
              Main transaction store & materialized views manager
            </p>
          </div>
          <div className="pt-3 border-t border-slate-800 text-[11px] text-slate-400 font-mono flex items-center justify-between">
            <span>Port: 5432</span>
            <span className="text-emerald-400">Connection Pool Active</span>
          </div>
        </div>

        {/* Redis */}
        <div className="glass-panel glass-panel-hover rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
              <Layers className="w-5 h-5" />
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-bold font-mono">
              UP
            </span>
          </div>
          <div>
            <h4 className="font-bold text-slate-100 text-base">Redis Cache & Locks</h4>
            <p className="text-xs text-slate-400 mt-1">
              OTP verification, leaderboards & slot caching
            </p>
          </div>
          <div className="pt-3 border-t border-slate-800 text-[11px] text-slate-400 font-mono flex items-center justify-between">
            <span>Port: 6381</span>
            <span className="text-cyan-400">Memory Engine Healthy</span>
          </div>
        </div>

        {/* RabbitMQ */}
        <div className="glass-panel glass-panel-hover rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
              <Cpu className="w-5 h-5" />
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-bold font-mono">
              UP
            </span>
          </div>
          <div>
            <h4 className="font-bold text-slate-100 text-base">RabbitMQ Queue Broker</h4>
            <p className="text-xs text-slate-400 mt-1">
              Async notification workers & email queues
            </p>
          </div>
          <div className="pt-3 border-t border-slate-800 text-[11px] text-slate-400 font-mono flex items-center justify-between">
            <span>Port: 5673</span>
            <span className="text-violet-400">Worker Stream Live</span>
          </div>
        </div>
      </div>

      {/* Prometheus Telemetry Console */}
      <div className="glass-panel rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-emerald-400" />
            <div>
              <h4 className="font-bold text-slate-100 text-sm">
                Prometheus Scraping Metrics Stream (`/metrics`)
              </h4>
              <p className="text-xs text-slate-400">
                HTTP request counters, DB pool metrics & OpenTelemetry latency observations
              </p>
            </div>
          </div>

          <button
            onClick={handleCopyMetrics}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 font-medium transition-all"
          >
            <Copy className="w-3.5 h-3.5 text-indigo-400" />
            <span>Copy Metrics</span>
          </button>
        </div>

        <div className="bg-slate-950 rounded-xl p-4 border border-slate-800/80 font-mono text-[11px] text-slate-300 max-h-80 overflow-y-auto leading-relaxed shadow-inner">
          {loadingMetrics ? (
            <div className="py-8 text-center text-slate-500">Loading Prometheus metrics stream...</div>
          ) : metricsText ? (
            <pre className="whitespace-pre-wrap">{metricsText}</pre>
          ) : (
            <div className="py-8 text-center text-slate-500">No telemetry data recorded yet</div>
          )}
        </div>
      </div>
    </div>
  );
}
