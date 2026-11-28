import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { formatINR, formatHumanDuration } from '../utils/formatters';
import { BarChart3, Download, TrendingUp, TrendingDown, DollarSign, PieChart, Award } from 'lucide-react';

export default function ReportsView() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/reports/analytics')
      .then(r => r.json())
      .then(res => {
        if (res.success) setData(res.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleExportCSV = () => {
    if (!data) return;
    let csv = 'Report,Section,Item,Value\n';
    const fin = data.financialOverview || {};
    csv += `Financial,Gaming Revenue,,${fin.total_gaming || 0}\n`;
    csv += `Financial,F&B Revenue,,${fin.total_fnb || 0}\n`;
    csv += `Financial,GST Tax Collected,,${fin.total_gst || 0}\n`;
    csv += `Financial,Discounts,,${fin.total_discounts || 0}\n`;
    csv += `Financial,Total Expenses,,${fin.totalExpenses || 0}\n`;
    csv += `Financial,Additional Income,,${fin.totalAdditionalIncome || 0}\n`;
    csv += `Financial,Net Operating Profit,,${fin.netProfit || 0}\n`;

    (data.stationRevenue || []).forEach(s => {
      csv += `Station,${s.station_name},${s.category_name},${s.gaming_revenue}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ApexPlay_Analytics_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  if (loading || !data) {
    return <div className="p-12 text-center text-slate-500 text-xs">Loading analytics and financial reports...</div>;
  }

  const fin = data.financialOverview || {};

  return (
    <div className="p-6 space-y-6">
      {/* Title & Export */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-cyan-400" />
            Financial Reports & Business Analytics
          </h2>
          <p className="text-xs text-slate-400">
            P&L statement, station utilization, category breakdown, and tax reports
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shadow-lg shadow-cyan-600/20 flex items-center gap-1.5 transition shrink-0"
        >
          <Download className="w-4 h-4" />
          Export Report (CSV)
        </button>
      </div>

      {/* P&L Statement Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-dark-850 border border-slate-800 shadow-md">
          <span className="text-xs font-semibold text-slate-400 block mb-1">Total Gross Revenue</span>
          <div className="text-2xl font-black font-mono text-white">{formatINR(fin.grossRevenue || 0)}</div>
          <span className="text-[11px] text-slate-500">Invoiced Sales + Income</span>
        </div>

        <div className="p-5 rounded-2xl bg-dark-850 border border-slate-800 shadow-md">
          <span className="text-xs font-semibold text-slate-400 block mb-1">Total GST Tax Collected</span>
          <div className="text-2xl font-black font-mono text-cyan-400">{formatINR(fin.total_gst || 0)}</div>
          <span className="text-[11px] text-slate-500">CGST (9%) + SGST (9%)</span>
        </div>

        <div className="p-5 rounded-2xl bg-dark-850 border border-slate-800 shadow-md">
          <span className="text-xs font-semibold text-slate-400 block mb-1">Total Expenses Logged</span>
          <div className="text-2xl font-black font-mono text-rose-400">{formatINR(fin.totalExpenses || 0)}</div>
          <span className="text-[11px] text-slate-500">Rent, power, internet, restock</span>
        </div>

        <div className="p-5 rounded-2xl bg-dark-850 border border-slate-800 shadow-md">
          <span className="text-xs font-semibold text-slate-400 block mb-1">Net Operating Profit</span>
          <div className={`text-2xl font-black font-mono ${
            (fin.netProfit || 0) >= 0 ? 'text-emerald-400' : 'text-rose-400'
          }`}>
            {formatINR(fin.netProfit || 0)}
          </div>
          <span className="text-[11px] text-slate-500">Revenue minus operating expenses</span>
        </div>
      </div>

      {/* Station Leaderboard & Category Share */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Station Leaderboard */}
        <div className="p-5 rounded-2xl bg-dark-850 border border-slate-800 shadow-lg space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
            Top Gaming Stations by Revenue
          </h3>
          <div className="space-y-3">
            {(data.stationRevenue || []).map((s, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-dark-900 border border-slate-800 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-white text-xs">{s.station_name}</h4>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {s.category_name} &bull; {s.sessions_count} sessions &bull; {formatHumanDuration(s.total_seconds)}
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-mono font-black text-sm text-cyan-400">{formatINR(s.gaming_revenue)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Category Share & Payments Breakdown */}
        <div className="space-y-6">
          {/* Categories */}
          <div className="p-5 rounded-2xl bg-dark-850 border border-slate-800 shadow-lg space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
              Revenue by Gaming Category
            </h3>
            <div className="space-y-2">
              {(data.categoryRevenue || []).map((cat, idx) => (
                <div key={idx} className="flex justify-between items-center text-xs py-1 border-b border-slate-800">
                  <span className="text-white font-medium">{cat.category_name}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-slate-500">{cat.sessions_count} sessions</span>
                    <span className="font-mono font-bold text-emerald-400">{formatINR(cat.revenue)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Payment Methods Split */}
          <div className="p-5 rounded-2xl bg-dark-850 border border-slate-800 shadow-lg space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
              Payment Methods Breakdown
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {(data.paymentMethods || []).map((pm, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-dark-900 border border-slate-800">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">{pm.payment_method}</span>
                  <div className="text-base font-black font-mono text-cyan-400 mt-0.5">{formatINR(pm.total_amount)}</div>
                  <span className="text-[10px] text-slate-500">{pm.count} transactions</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
