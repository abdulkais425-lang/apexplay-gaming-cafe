import React, { useState, useEffect } from 'react';
import { formatDateTime } from '../utils/formatters';
import { History, Search, Shield, Filter } from 'lucide-react';

export default function ActivityLogsView() {
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/activity-logs?limit=100')
      .then(r => r.json())
      .then(res => {
        if (res.success) setLogs(res.data);
      });
  }, []);

  const filtered = logs.filter(l => {
    const text = `${l.action_type} ${l.description} ${l.staff_name}`.toLowerCase();
    return text.includes(search.toLowerCase());
  });

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <History className="w-5 h-5 text-cyan-400" />
          Audit Trail & Activity Timeline
        </h2>
        <p className="text-xs text-slate-400">
          Permanent chronological log of all session events, discounts, refunds, and financial operations
        </p>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Filter activity logs by staff name, action, or description..."
          className="w-full pl-10 pr-4 py-2 bg-dark-850 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
        />
      </div>

      <div className="bg-dark-850 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
        <div className="divide-y divide-slate-800/60">
          {filtered.map(log => (
            <div key={log.id} className="p-4 hover:bg-dark-800/40 transition flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-mono text-[10px] font-bold">
                    {log.action_type}
                  </span>
                  <span className="text-xs font-semibold text-white">{log.staff_name || 'System'}</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{log.description}</p>
                {log.reason && (
                  <p className="text-[11px] text-amber-400/80 italic">Reason: {log.reason}</p>
                )}
              </div>

              <span className="text-[11px] text-slate-500 font-mono shrink-0">
                {formatDateTime(log.created_at)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
