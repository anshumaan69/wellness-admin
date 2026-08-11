"use client";

import React, { useState } from 'react';
import { Provider, approveProvider } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { 
  UserCheck, 
  Search, 
  ShieldCheck, 
  Clock, 
  Award, 
  Stethoscope, 
  Dumbbell, 
  Sparkles,
  CheckCircle,
  Tag
} from 'lucide-react';

interface ProvidersViewProps {
  providers: Provider[];
  onRefresh: () => void;
}

export default function ProvidersView({ providers, onRefresh }: ProvidersViewProps) {
  const { toast } = useAuth();
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'doctor' | 'trainer'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [selectedProvider, setSelectedProvider] = useState<Provider | null>(null);

  const filteredProviders = providers.filter((p) => {
    // Filter by category
    if (filter === 'pending' && p.is_approved) return false;
    if (filter === 'approved' && !p.is_approved) return false;
    if (filter === 'doctor' && p.provider_type !== 'doctor') return false;
    if (filter === 'trainer' && p.provider_type !== 'trainer') return false;

    // Search query
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const matchName = p.full_name?.toLowerCase().includes(q);
      const matchSpec = p.specialization?.toLowerCase().includes(q);
      const matchQual = p.qualification?.toLowerCase().includes(q);
      return matchName || matchSpec || matchQual;
    }

    return true;
  });

  const handleApprove = async (providerId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setApprovingId(providerId);
    try {
      const res = await approveProvider(providerId);
      if (res.success) {
        toast('Provider profile approved successfully!', 'success');
        onRefresh();
        if (selectedProvider && selectedProvider.user_id === providerId) {
          setSelectedProvider((prev) => prev ? { ...prev, is_approved: true } : null);
        }
      } else {
        toast(res.message || 'Failed to approve provider', 'error');
      }
    } catch (err: any) {
      toast('Network error while approving provider', 'error');
    } finally {
      setApprovingId(null);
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
            placeholder="Search provider, specialization..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-xs text-slate-100"
          />
        </div>

        {/* Filter Buttons */}
        <div className="flex items-center gap-1.5 glass-panel p-1 rounded-xl">
          {[
            { id: 'all', label: 'All' },
            { id: 'pending', label: 'Pending Approval' },
            { id: 'approved', label: 'Approved' },
            { id: 'doctor', label: 'Doctors' },
            { id: 'trainer', label: 'Trainers' },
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

      {/* Providers Table / Cards */}
      <div className="glass-panel rounded-2xl overflow-hidden border border-slate-800/80">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-900/80 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                <th className="py-3.5 px-6">Provider Name</th>
                <th className="py-3.5 px-6">Type & Specialty</th>
                <th className="py-3.5 px-6">Qualification & Exp</th>
                <th className="py-3.5 px-6">Consultation Fee</th>
                <th className="py-3.5 px-6">Status</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredProviders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    <UserCheck className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    <span>No providers found matching your filter</span>
                  </td>
                </tr>
              ) : (
                filteredProviders.map((provider) => {
                  const isDoctor = provider.provider_type === 'doctor';
                  return (
                    <tr
                      key={provider.user_id}
                      onClick={() => setSelectedProvider(provider)}
                      className="hover:bg-slate-800/40 cursor-pointer transition-colors"
                    >
                      {/* Name & ID */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                            isDoctor ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          }`}>
                            {isDoctor ? <Stethoscope className="w-4 h-4" /> : <Dumbbell className="w-4 h-4" />}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-200">
                              {provider.full_name || 'Provider'}
                            </div>
                            <div className="text-[10px] font-mono text-slate-400">
                              Ref: {provider.unique_referral_code || 'REF-N/A'}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Type & Specialty */}
                      <td className="py-4 px-6">
                        <div className="font-medium text-slate-200 capitalize">
                          {provider.provider_type}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {provider.specialization}
                        </div>
                      </td>

                      {/* Qualification & Exp */}
                      <td className="py-4 px-6">
                        <div className="text-slate-300 font-medium">
                          {provider.qualification}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {provider.experience_years} Years Experience
                        </div>
                      </td>

                      {/* Fees */}
                      <td className="py-4 px-6 font-mono font-bold text-slate-100">
                        ₹{parseFloat(String(provider.fees || 0)).toFixed(2)}
                      </td>

                      {/* Status Badge */}
                      <td className="py-4 px-6">
                        {provider.is_approved ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-medium">
                            <ShieldCheck className="w-3 h-3" />
                            <span>Verified</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-medium">
                            <Clock className="w-3 h-3" />
                            <span>Pending</span>
                          </span>
                        )}
                      </td>

                      {/* Action */}
                      <td className="py-4 px-6 text-right" onClick={(e) => e.stopPropagation()}>
                        {!provider.is_approved ? (
                          <button
                            onClick={(e) => handleApprove(provider.user_id, e)}
                            disabled={approvingId === provider.user_id}
                            className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white font-medium text-xs transition-all shadow-md flex items-center gap-1.5 ml-auto disabled:opacity-50"
                          >
                            {approvingId === provider.user_id ? (
                              <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                              <>
                                <CheckCircle className="w-3.5 h-3.5" />
                                <span>Approve</span>
                              </>
                            )}
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-500 font-mono">Approved</span>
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

      {/* Provider Details Modal / Drawer */}
      {selectedProvider && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-lg glass-panel rounded-2xl border border-slate-800 p-6 space-y-6 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-100 text-base">
                    {selectedProvider.full_name || 'Provider Details'}
                  </h3>
                  <div className="text-xs text-slate-400 capitalize">
                    {selectedProvider.provider_type} • {selectedProvider.specialization}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedProvider(null)}
                className="text-slate-400 hover:text-slate-200 text-sm px-2 py-1 rounded-lg bg-slate-900 border border-slate-800"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
                <div className="text-slate-400 font-medium mb-1">Qualification</div>
                <div className="text-slate-100 font-bold">{selectedProvider.qualification}</div>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
                <div className="text-slate-400 font-medium mb-1">Experience</div>
                <div className="text-slate-100 font-bold">{selectedProvider.experience_years} Years</div>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
                <div className="text-slate-400 font-medium mb-1">Consultation Fees</div>
                <div className="text-slate-100 font-mono font-bold text-emerald-400">
                  ₹{parseFloat(String(selectedProvider.fees || 0)).toFixed(2)}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
                <div className="text-slate-400 font-medium mb-1">Unique Referral Code</div>
                <div className="text-slate-100 font-mono font-bold">{selectedProvider.unique_referral_code || 'N/A'}</div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-800">
              <div>
                <span className="text-xs text-slate-400">Verification Status: </span>
                {selectedProvider.is_approved ? (
                  <span className="text-xs font-bold text-emerald-400">Approved & Active</span>
                ) : (
                  <span className="text-xs font-bold text-amber-400">Pending Review</span>
                )}
              </div>

              {!selectedProvider.is_approved && (
                <button
                  onClick={() => handleApprove(selectedProvider.user_id)}
                  disabled={approvingId === selectedProvider.user_id}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white font-medium text-xs shadow-lg flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Approve Doctor Profile</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
