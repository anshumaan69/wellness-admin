"use client";

import React, { useState } from 'react';
import { Booking, updateBookingStatus } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { 
  Calendar, 
  Search, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Video, 
  MapPin, 
  RefreshCw,
  User
} from 'lucide-react';

interface BookingsViewProps {
  bookings: Booking[];
  onRefresh: () => void;
}

export default function BookingsView({ bookings, onRefresh }: BookingsViewProps) {
  const { toast } = useAuth();
  const [filter, setFilter] = useState<'all' | 'pending' | 'confirmed' | 'completed' | 'cancelled'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filteredBookings = bookings.filter((b) => {
    if (filter !== 'all' && b.status !== filter) return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const matchCustomer = b.customer_name?.toLowerCase().includes(q);
      const matchProvider = b.provider_name?.toLowerCase().includes(q);
      const matchDate = b.booking_date?.toLowerCase().includes(q);
      return matchCustomer || matchProvider || matchDate;
    }
    return true;
  });

  const handleStatusChange = async (booking: Booking, newStatus: string) => {
    setUpdatingId(booking.id);
    try {
      const res = await updateBookingStatus(booking.id, newStatus, booking.version);
      if (res.success || res.id) {
        toast(`Booking status updated to ${newStatus.toUpperCase()}`, 'success');
        onRefresh();
      } else {
        toast(res.message || 'Status transition failed', 'error');
      }
    } catch (err: any) {
      toast('Failed to update booking status', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-medium">
            <CheckCircle className="w-3 h-3" />
            <span>Confirmed</span>
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-[11px] font-medium">
            <CheckCircle className="w-3 h-3" />
            <span>Completed</span>
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 text-[11px] font-medium">
            <XCircle className="w-3 h-3" />
            <span>Cancelled</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-medium">
            <Clock className="w-3 h-3" />
            <span>Pending</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 p-8">
      {/* Top Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search customer, provider, date..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-xs text-slate-100"
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 glass-panel p-1 rounded-xl">
          {[
            { id: 'all', label: 'All Bookings' },
            { id: 'pending', label: 'Pending' },
            { id: 'confirmed', label: 'Confirmed' },
            { id: 'completed', label: 'Completed' },
            { id: 'cancelled', label: 'Cancelled' },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filter === f.id
                  ? 'bg-gradient-to-r from-indigo-600 to-emerald-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Bookings Table */}
      <div className="glass-panel rounded-2xl overflow-hidden border border-slate-800/80">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-900/80 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                <th className="py-3.5 px-6">Booking Date & Time</th>
                <th className="py-3.5 px-6">Customer</th>
                <th className="py-3.5 px-6">Assigned Provider</th>
                <th className="py-3.5 px-6">Type</th>
                <th className="py-3.5 px-6">Status</th>
                <th className="py-3.5 px-6 text-right">Update Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    <Calendar className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    <span>No bookings found matching criteria</span>
                  </td>
                </tr>
              ) : (
                filteredBookings.map((booking) => {
                  const dateFormatted = new Date(booking.booking_date).toLocaleDateString([], {
                    weekday: 'short',
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  });

                  const isTerminal = booking.status === 'completed' || booking.status === 'cancelled';

                  return (
                    <tr key={booking.id} className="hover:bg-slate-800/30 transition-colors">
                      {/* Date & Slot */}
                      <td className="py-4 px-6">
                        <div className="font-semibold text-slate-200">{dateFormatted}</div>
                        <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                          {booking.start_time} - {booking.end_time}
                        </div>
                      </td>

                      {/* Customer */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <User className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                          <span className="font-medium text-slate-200">
                            {booking.customer_name || booking.customer_id || 'N/A'}
                          </span>
                        </div>
                      </td>

                      {/* Provider */}
                      <td className="py-4 px-6">
                        <div className="font-medium text-slate-200">
                          {booking.provider_name || booking.provider_id || 'N/A'}
                        </div>
                      </td>

                      {/* Consultation Type */}
                      <td className="py-4 px-6">
                        {booking.consultation_type === 'online' ? (
                          <span className="inline-flex items-center gap-1 text-[11px] text-indigo-300 font-medium">
                            <Video className="w-3 h-3 text-indigo-400" />
                            <span>Online</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] text-amber-300 font-medium">
                            <MapPin className="w-3 h-3 text-amber-400" />
                            <span>Offline</span>
                          </span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-4 px-6">{getStatusBadge(booking.status)}</td>

                      {/* Action Dropdown / Buttons */}
                      <td className="py-4 px-6 text-right">
                        {isTerminal ? (
                          <span className="text-[11px] font-mono text-slate-500">Locked State</span>
                        ) : (
                          <div className="flex items-center justify-end gap-1.5">
                            {booking.status === 'pending' && (
                              <button
                                onClick={() => handleStatusChange(booking, 'confirmed')}
                                disabled={updatingId === booking.id}
                                className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 text-[11px] font-medium transition-all"
                              >
                                Confirm
                              </button>
                            )}
                            {booking.status === 'confirmed' && (
                              <button
                                onClick={() => handleStatusChange(booking, 'completed')}
                                disabled={updatingId === booking.id}
                                className="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/30 text-[11px] font-medium transition-all"
                              >
                                Complete
                              </button>
                            )}
                            <button
                              onClick={() => handleStatusChange(booking, 'cancelled')}
                              disabled={updatingId === booking.id}
                              className="px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 text-[11px] font-medium transition-all"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
