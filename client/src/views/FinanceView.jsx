import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { formatINR, formatDateTime } from '../utils/formatters';
import {
  Banknote,
  TrendingUp,
  TrendingDown,
  Plus,
  Calendar,
  Filter,
  Search,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  Receipt,
  CreditCard,
  Building,
  Sparkles,
  Download,
  Trash2,
  FileText
} from 'lucide-react';

export default function FinanceView() {
  const { currentUser, addToast } = useApp();
  const [activeSubTab, setActiveSubTab] = useState('overview'); // 'overview' | 'income' | 'expenses' | 'cash_drawer' | 'history'

  const [loading, setLoading] = useState(false);
  const [overview, setOverview] = useState(null);
  const [cashDrawer, setCashDrawer] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [incomeList, setIncomeList] = useState([]);

  // Forms modal states
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showAddIncome, setShowAddIncome] = useState(false);
  const [actualCashInput, setActualCashInput] = useState('');
  const [cashNotes, setCashNotes] = useState('');

  // Expense form state
  const [expTitle, setExpTitle] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expCategory, setExpCategory] = useState('Rent');
  const [expPaymentMethod, setExpPaymentMethod] = useState('cash');
  const [expDate, setExpDate] = useState(new Date().toISOString().split('T')[0]);
  const [expNotes, setExpNotes] = useState('');

  // Income form state
  const [incTitle, setIncTitle] = useState('');
  const [incAmount, setIncAmount] = useState('');
  const [incCategory, setIncCategory] = useState('Café Sales');
  const [incPaymentMethod, setIncPaymentMethod] = useState('upi');
  const [incDate, setIncDate] = useState(new Date().toISOString().split('T')[0]);
  const [incNotes, setIncNotes] = useState('');

  // Filter states for transaction history
  const [filterRange, setFilterRange] = useState('all'); // 'today' | 'yesterday' | 'week' | 'month' | 'all'
  const [filterType, setFilterType] = useState('all'); // 'all' | 'income' | 'expense' | 'invoice'
  const [searchQuery, setSearchQuery] = useState('');

  const expenseCategories = [
    'Rent',
    'Electricity',
    'Internet',
    'Staff salary',
    'Equipment purchase',
    'Equipment maintenance',
    'Product purchase',
    'Gaming subscriptions',
    'Marketing',
    'Other expenses'
  ];

  const incomeCategories = [
    'Gaming Invoices',
    'Café Sales',
    'Tournaments Entry Fees',
    'Sponsorship',
    'Device Rental',
    'Other Income'
  ];

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [ovRes, cdRes, txRes, expRes, incRes] = await Promise.all([
        fetch('/api/finance/overview').then(r => r.json()),
        fetch('/api/finance/cash-drawer').then(r => r.json()),
        fetch('/api/finance/transactions').then(r => r.json()),
        fetch('/api/expenses').then(r => r.json()),
        fetch('/api/income').then(r => r.json())
      ]);

      if (ovRes.success) setOverview(ovRes.data);
      if (cdRes.success) setCashDrawer(cdRes.data);
      if (txRes.success) setTransactions(txRes.data);
      if (expRes.success) setExpenses(expRes.data);
      if (incRes.success) setIncomeList(incRes.data);
    } catch (err) {
      console.error('Failed to load finance data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAddExpense = async (e) => {
    e.preventDefault();
    if (!expTitle || !expAmount) return;

    try {
      const res = await fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: expTitle,
          amount: Number(expAmount),
          category: expCategory,
          payment_method: expPaymentMethod,
          date: expDate,
          notes: expNotes,
          staff_id: currentUser?.id,
          staff_name: currentUser?.name
        })
      }).then(r => r.json());

      if (res.success) {
        addToast('Expense recorded successfully.', 'success');
        setExpTitle('');
        setExpAmount('');
        setExpNotes('');
        setShowAddExpense(false);
        loadData();
      } else {
        addToast(res.error || 'Failed to record expense.', 'error');
      }
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleAddIncome = async (e) => {
    e.preventDefault();
    if (!incTitle || !incAmount) return;

    try {
      const res = await fetch('/api/income', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: incTitle,
          amount: Number(incAmount),
          category: incCategory,
          payment_method: incPaymentMethod,
          date: incDate,
          notes: incNotes,
          staff_id: currentUser?.id
        })
      }).then(r => r.json());

      if (res.success) {
        addToast('Income recorded successfully.', 'success');
        setIncTitle('');
        setIncAmount('');
        setIncNotes('');
        setShowAddIncome(false);
        loadData();
      } else {
        addToast(res.error || 'Failed to record income.', 'error');
      }
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleReconcileCash = async (e) => {
    e.preventDefault();
    if (!actualCashInput) return;

    try {
      const res = await fetch('/api/finance/cash-reconciliation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          expected_amount: cashDrawer?.expectedClosingCash || 0,
          actual_amount: Number(actualCashInput),
          notes: cashNotes,
          staff_id: currentUser?.id,
          staff_name: currentUser?.name
        })
      }).then(r => r.json());

      if (res.success) {
        addToast(res.message, 'success');
        setActualCashInput('');
        setCashNotes('');
        loadData();
      } else {
        addToast(res.error || 'Failed to reconcile cash drawer.', 'error');
      }
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  // Filtered transactions
  const filteredTransactions = transactions.filter(t => {
    if (filterType !== 'all') {
      if (filterType === 'income' && t.flow_type !== 'income') return false;
      if (filterType === 'expense' && t.flow_type !== 'expense') return false;
      if (filterType === 'invoice' && t.entity_type !== 'invoice') return false;
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchTitle = (t.title || '').toLowerCase().includes(q);
      const matchParty = (t.counterparty || '').toLowerCase().includes(q);
      const matchCat = (t.category || '').toLowerCase().includes(q);
      if (!matchTitle && !matchParty && !matchCat) return false;
    }
    return true;
  });

  const ov = overview || {
    todayTotalRevenue: 0,
    todayGamingRevenue: 0,
    todayProductSales: 0,
    todayOtherIncome: 0,
    todayExpenses: 0,
    todayPendingPayments: 0,
    operatingProfit: 0,
    paymentMethods: { cash: 0, upi: 0, card: 0, other: 0 }
  };

  const cd = cashDrawer || {
    openingCash: 2000,
    cashReceived: 0,
    cashExpenses: 0,
    cashRefunds: 0,
    expectedClosingCash: 2000,
    actualCounted: null,
    difference: 0
  };

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header & Sub-Tab Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Banknote className="w-7 h-7 text-blue-600" />
            <span>Finance Management</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Complete revenue, income, expense, cash drawer, and financial ledger
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowAddIncome(true)}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-sm transition flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>+ Add Income</span>
          </button>
          <button
            onClick={() => setShowAddExpense(true)}
            className="px-3.5 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-sm transition flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>+ Add Expense</span>
          </button>
          <button
            onClick={loadData}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Internal Navigation Sub-Tabs (All financial modules under one tab) */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto scrollbar-none">
        {[
          { id: 'overview', label: 'Financial Overview', icon: Sparkles },
          { id: 'income', label: 'Income Management', icon: TrendingUp },
          { id: 'expenses', label: 'Expense Management', icon: TrendingDown },
          { id: 'cash_drawer', label: 'Cash Balance & Drawer', icon: Wallet },
          { id: 'history', label: 'Transaction History', icon: Receipt }
        ].map(tab => {
          const Icon = tab.icon;
          const isSel = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id)}
              className={`px-4 py-2 rounded-xl font-bold text-xs transition flex items-center gap-2 whitespace-nowrap ${
                isSel
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* SUB-TAB 1: FINANCIAL OVERVIEW */}
      {activeSubTab === 'overview' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Main KPI Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-xs text-slate-500 font-semibold block mb-1">Today Total Revenue</span>
              <div className="text-2xl font-black font-mono text-slate-900 dark:text-white">
                {formatINR(ov.todayTotalRevenue)}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">Gaming + F&B + Other Income</div>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-xs text-slate-500 font-semibold block mb-1">Estimated Operating Profit</span>
              <div className={`text-2xl font-black font-mono ${ov.operatingProfit >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                {formatINR(ov.operatingProfit)}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">Total Rev - Total Expenses</div>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-xs text-slate-500 font-semibold block mb-1">Total Today Expenses</span>
              <div className="text-2xl font-black font-mono text-rose-500">
                {formatINR(ov.todayExpenses)}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">Recorded operating costs</div>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-xs text-slate-500 font-semibold block mb-1">Pending Credit Balances</span>
              <div className="text-2xl font-black font-mono text-amber-500">
                {formatINR(ov.todayPendingPayments)}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">Unsettled customer invoices</div>
            </div>
          </div>

          {/* Revenue Breakdown & Payment Methods Split */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Revenue Components */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <Receipt className="w-4 h-4 text-blue-500" />
                <span>Revenue Source Breakdown (Today)</span>
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Gaming Sessions</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">{formatINR(ov.todayGamingRevenue)}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Products & Pantry (F&B)</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">{formatINR(ov.todayProductSales)}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Additional / Other Income</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">{formatINR(ov.todayOtherIncome)}</span>
                </div>
              </div>
            </div>

            {/* Payment Method Collections */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-emerald-500" />
                <span>Payment Collections by Mode</span>
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800">
                  <span className="text-xs text-slate-500 block mb-1">Cash In Hand</span>
                  <span className="font-mono font-black text-lg text-emerald-600 dark:text-emerald-400">{formatINR(ov.paymentMethods.cash)}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800">
                  <span className="text-xs text-slate-500 block mb-1">UPI QR Online</span>
                  <span className="font-mono font-black text-lg text-blue-600 dark:text-blue-400">{formatINR(ov.paymentMethods.upi)}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800">
                  <span className="text-xs text-slate-500 block mb-1">Debit / Credit Card</span>
                  <span className="font-mono font-black text-lg text-violet-600 dark:text-violet-400">{formatINR(ov.paymentMethods.card)}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800">
                  <span className="text-xs text-slate-500 block mb-1">Other / Split</span>
                  <span className="font-mono font-black text-lg text-slate-700 dark:text-slate-300">{formatINR(ov.paymentMethods.other)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: INCOME MANAGEMENT */}
      {activeSubTab === 'income' && (
        <div className="space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base text-slate-900 dark:text-white">Additional Income Records</h2>
            <button
              onClick={() => setShowAddIncome(true)}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-sm transition flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Record Income</span>
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Income Title</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Payment Method</th>
                    <th className="py-3 px-4 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {incomeList.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400">
                        No additional income entries recorded yet.
                      </td>
                    </tr>
                  ) : (
                    incomeList.map(inc => (
                      <tr key={inc.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="py-3 px-4 font-mono">{inc.date}</td>
                        <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{inc.title}</td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold text-[11px]">
                            {inc.category}
                          </span>
                        </td>
                        <td className="py-3 px-4 uppercase font-semibold text-[11px]">{inc.payment_method}</td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                          +{formatINR(inc.amount)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: EXPENSE MANAGEMENT */}
      {activeSubTab === 'expenses' && (
        <div className="space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base text-slate-900 dark:text-white">Operating Expenses</h2>
            <button
              onClick={() => setShowAddExpense(true)}
              className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-sm transition flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Record Expense</span>
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Expense Title</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Paid Via</th>
                    <th className="py-3 px-4 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {expenses.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400">
                        No expenses recorded yet.
                      </td>
                    </tr>
                  ) : (
                    expenses.map(exp => (
                      <tr key={exp.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="py-3 px-4 font-mono">{exp.date}</td>
                        <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{exp.title}</td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 font-semibold text-[11px]">
                            {exp.category}
                          </span>
                        </td>
                        <td className="py-3 px-4 uppercase font-semibold text-[11px]">{exp.payment_method}</td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-rose-600 dark:text-rose-400">
                          -{formatINR(exp.amount)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: CASH BALANCE / CASH DRAWER */}
      {activeSubTab === 'cash_drawer' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Drawer Breakdown Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-xs text-slate-500 font-semibold block mb-1">Opening Cash Balance</span>
              <div className="text-xl sm:text-2xl font-black font-mono text-slate-900 dark:text-white">
                {formatINR(cd.openingCash)}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-xs text-slate-500 font-semibold block mb-1">+ Cash Received (Today)</span>
              <div className="text-xl sm:text-2xl font-black font-mono text-emerald-500">
                +{formatINR(cd.cashReceived)}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-xs text-slate-500 font-semibold block mb-1">- Cash Expenses</span>
              <div className="text-xl sm:text-2xl font-black font-mono text-rose-500">
                -{formatINR(cd.cashExpenses)}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border-2 border-blue-500/40 shadow-sm">
              <span className="text-xs text-blue-600 dark:text-blue-400 font-bold block mb-1">= Expected Closing Cash</span>
              <div className="text-xl sm:text-2xl font-black font-mono text-blue-600 dark:text-blue-400">
                {formatINR(cd.expectedClosingCash)}
              </div>
            </div>
          </div>

          {/* Cash Drawer Counting & Reconciliation Form */}
          <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="font-bold text-base text-slate-900 dark:text-white mb-2 flex items-center gap-2">
              <Wallet className="w-5 h-5 text-blue-600" />
              <span>Physical Cash Reconciliation</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Count the physical cash in the drawer and enter below to verify against expected balance.
            </p>

            <form onSubmit={handleReconcileCash} className="space-y-4 max-w-lg">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Actual Cash Counted (₹)
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={actualCashInput}
                  onChange={e => setActualCashInput(e.target.value)}
                  placeholder="e.g. 6500"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-mono text-base font-bold focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              {actualCashInput !== '' && (
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-semibold">
                  <span>Cash Difference:</span>
                  <span className={`font-mono text-sm font-bold ${
                    Number(actualCashInput) - cd.expectedClosingCash === 0
                      ? 'text-emerald-500'
                      : Number(actualCashInput) - cd.expectedClosingCash > 0
                      ? 'text-blue-500'
                      : 'text-rose-500'
                  }`}>
                    {Number(actualCashInput) - cd.expectedClosingCash === 0
                      ? '₹0.00 (Perfect Match)'
                      : formatINR(Number(actualCashInput) - cd.expectedClosingCash)}
                  </span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Reconciliation Notes / Remarks
                </label>
                <input
                  type="text"
                  value={cashNotes}
                  onChange={e => setCashNotes(e.target.value)}
                  placeholder="e.g. Verified with counter cashier"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md transition active:scale-98"
              >
                Record Cash Reconciliation
              </button>
            </form>
          </div>
        </div>
      )}

      {/* SUB-TAB 5: UNIFIED TRANSACTION LEDGER */}
      {activeSubTab === 'history' && (
        <div className="space-y-4 animate-fadeIn">
          {/* Filters Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search transactions..."
                  className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs w-48 sm:w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <select
                value={filterType}
                onChange={e => setFilterType(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:outline-none"
              >
                <option value="all">All Flows</option>
                <option value="income">Income Only</option>
                <option value="expense">Expenses Only</option>
                <option value="invoice">Invoices Only</option>
              </select>
            </div>

            <span className="text-xs text-slate-400 font-mono">
              {filteredTransactions.length} records found
            </span>
          </div>

          {/* Unified Ledger Table */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Date / Time</th>
                    <th className="py-3 px-4">Transaction Details</th>
                    <th className="py-3 px-4">Party / Channel</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {filteredTransactions.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400">
                        No transactions found matching your criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredTransactions.map(tx => {
                      const isIncome = tx.flow_type === 'income';
                      return (
                        <tr key={tx.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                          <td className="py-3 px-4 font-mono text-slate-500">{formatDateTime(tx.created_at)}</td>
                          <td className="py-3 px-4">
                            <span className="font-bold text-slate-900 dark:text-white block">{tx.title}</span>
                            <span className="text-[10px] text-slate-400 uppercase tracking-wider">{tx.category}</span>
                          </td>
                          <td className="py-3 px-4 font-medium text-slate-600 dark:text-slate-300">{tx.counterparty || '--'}</td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase tracking-wider ${
                              isIncome
                                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                                : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                            }`}>
                              {tx.flow_type}
                            </span>
                          </td>
                          <td className={`py-3 px-4 text-right font-mono font-bold text-sm ${
                            isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                          }`}>
                            {isIncome ? '+' : '-'}{formatINR(tx.amount)}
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
      )}

      {/* MODAL: ADD EXPENSE */}
      {showAddExpense && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-2xl p-6">
            <h3 className="font-bold text-base text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-rose-500" />
              <span>Record Café Expense</span>
            </h3>

            <form onSubmit={handleAddExpense} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Expense Title</label>
                <input
                  type="text"
                  required
                  value={expTitle}
                  onChange={e => setExpTitle(e.target.value)}
                  placeholder="e.g. Fiber Internet Bill / PS5 Controller Repair"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Amount (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={expAmount}
                    onChange={e => setExpAmount(e.target.value)}
                    placeholder="e.g. 1500"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-mono text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Payment Method</label>
                  <select
                    value={expPaymentMethod}
                    onChange={e => setExpPaymentMethod(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:outline-none"
                  >
                    <option value="cash">Cash in Hand</option>
                    <option value="upi">UPI / Online</option>
                    <option value="card">Bank / Card</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Category</label>
                <select
                  value={expCategory}
                  onChange={e => setExpCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:outline-none"
                >
                  {expenseCategories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Date</label>
                <input
                  type="date"
                  value={expDate}
                  onChange={e => setExpDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddExpense(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md transition"
                >
                  Save Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD INCOME */}
      {showAddIncome && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-2xl p-6">
            <h3 className="font-bold text-base text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-500" />
              <span>Record Other Income</span>
            </h3>

            <form onSubmit={handleAddIncome} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Income Description</label>
                <input
                  type="text"
                  required
                  value={incTitle}
                  onChange={e => setIncTitle(e.target.value)}
                  placeholder="e.g. Tournament Registration Entry Fees"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Amount (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={incAmount}
                    onChange={e => setIncAmount(e.target.value)}
                    placeholder="e.g. 2000"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-mono text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Payment Method</label>
                  <select
                    value={incPaymentMethod}
                    onChange={e => setIncPaymentMethod(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:outline-none"
                  >
                    <option value="upi">UPI / Online</option>
                    <option value="cash">Cash in Hand</option>
                    <option value="card">Bank / Card</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Category</label>
                <select
                  value={incCategory}
                  onChange={e => setIncCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:outline-none"
                >
                  {incomeCategories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Date</label>
                <input
                  type="date"
                  value={incDate}
                  onChange={e => setIncDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddIncome(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition"
                >
                  Save Income
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
