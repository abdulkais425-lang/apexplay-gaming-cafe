import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { formatINR, formatDuration } from '../utils/formatters';
import {
  Gamepad2,
  Play,
  Pause,
  Square,
  ArrowRightLeft,
  Receipt,
  Coffee,
  QrCode,
  Users,
  Clock,
  Sparkles,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  Flame,
  ChevronDown,
  ChevronUp,
  Search,
  UserCheck
} from 'lucide-react';

export default function DashboardView({ onNavigatePos }) {
  const {
    dashboardStats,
    stations,
    categories,
    handleStartSession,
    handlePauseSession,
    handleResumeSession,
    handleStopSession,
    openTransferModal,
    openAddFnbModal,
    openQrModal,
    setModalState,
    addToast
  } = useApp();

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [expandedDetails, setExpandedDetails] = useState({});
  const [customerSearch, setCustomerSearch] = useState('');
  const [customersList, setCustomersList] = useState([]);
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);
  const [stationPlayerCounts, setStationPlayerCounts] = useState({});

  useEffect(() => {
    fetch('/api/customers')
      .then(r => r.json())
      .then(res => {
        if (res.success && Array.isArray(res.data)) {
          setCustomersList(res.data);
        }
      })
      .catch(() => {});
  }, []);

  const toggleDetails = (stationId) => {
    setExpandedDetails(prev => ({
      ...prev,
      [stationId]: !prev[stationId]
    }));
  };

  const cyclePlayerCount = (stationId, currentPlayers) => {
    const current = stationPlayerCounts[stationId] || currentPlayers || 1;
    const next = current === 1 ? 2 : current === 2 ? 4 : 1;
    setStationPlayerCounts(prev => ({ ...prev, [stationId]: next }));
  };

  const filteredStations = stations.filter(s => {
    if (selectedCategory === 'all') return true;
    return s.category_id === selectedCategory;
  });

  const stats = dashboardStats || {};
  const stationStats = stats.stationStats || {};

  // Check if any station currently has active billing or playing session matching search
  const hasActiveBilling = stations.some(s => s.status === 'billing_required' || s.status === 'playing');

  const handleGenerateInvoice = () => {
    if (onNavigatePos) {
      onNavigatePos();
      return;
    }
    // If a station is in billing_required or playing, open billing modal
    const billableStation = stations.find(s => s.status === 'billing_required') || stations.find(s => s.status === 'playing');
    if (billableStation && billableStation.current_session_id) {
      handleStopSession(billableStation.current_session_id, billableStation);
    } else {
      addToast('Navigate to Billing POS tab to issue an invoice.', 'info');
    }
  };

  const filteredCustomerSuggestions = customersList.filter(c => {
    if (!customerSearch) return false;
    const q = customerSearch.toLowerCase();
    return (c.name && c.name.toLowerCase().includes(q)) || (c.phone && c.phone.includes(q));
  }).slice(0, 5);

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6 max-w-7xl mx-auto">
      {/* Top Banner KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3.5">
        {/* Total Today Revenue */}
        <div className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl dark:bg-dark-850 bg-white border dark:border-slate-800 border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs dark:text-slate-400 text-slate-500 mb-1">
            <span>Today Revenue</span>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-lg sm:text-xl font-black dark:text-white text-slate-900 font-mono tracking-tight">
            {formatINR(stats.todayTotalRevenue || 0)}
          </div>
          <div className="text-[10px] dark:text-slate-500 text-slate-500 mt-1">
            Gaming: {formatINR(stats.todayGamingRevenue || 0)} &bull; F&B: {formatINR(stats.todayFnbRevenue || 0)}
          </div>
        </div>

        {/* Daily Profit */}
        <div className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl dark:bg-dark-850 bg-white border dark:border-slate-800 border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs dark:text-slate-400 text-slate-500 mb-1">
            <span>Estimated Profit</span>
            <Sparkles className="w-4 h-4 text-cyan-500" />
          </div>
          <div className={`text-lg sm:text-xl font-black font-mono tracking-tight ${
            (stats.estimatedDailyProfit || 0) >= 0 ? 'text-emerald-500' : 'text-rose-500'
          }`}>
            {formatINR(stats.estimatedDailyProfit || 0)}
          </div>
          <div className="text-[10px] dark:text-slate-500 text-slate-500 mt-1">
            Expenses: {formatINR(stats.todayExpenses || 0)}
          </div>
        </div>

        {/* Active Sessions */}
        <div className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl dark:bg-dark-850 bg-white border dark:border-slate-800 border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs dark:text-slate-400 text-slate-500 mb-1">
            <span>Active Sessions</span>
            <Flame className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-lg sm:text-xl font-black dark:text-white text-slate-900 font-mono tracking-tight flex items-baseline gap-1.5">
            <span className="text-rose-500">{stationStats.playing || 0}</span>
            <span className="text-xs text-slate-500 font-normal">/ {stationStats.total || 0} stations</span>
          </div>
          <div className="text-[10px] dark:text-slate-500 text-slate-500 mt-1">
            {stationStats.paused || 0} paused &bull; {stationStats.billing_required || 0} pending bill
          </div>
        </div>

        {/* Available Stations */}
        <div className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl dark:bg-dark-850 bg-white border dark:border-slate-800 border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs dark:text-slate-400 text-slate-500 mb-1">
            <span>Available Stations</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-lg sm:text-xl font-black text-emerald-500 font-mono tracking-tight">
            {stationStats.available || 0}
          </div>
          <div className="text-[10px] dark:text-slate-500 text-slate-500 mt-1">
            Ready for instant start
          </div>
        </div>

        {/* Reserved Stations */}
        <div className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl dark:bg-dark-850 bg-white border dark:border-slate-800 border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs dark:text-slate-400 text-slate-500 mb-1">
            <span>Reserved Today</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-lg sm:text-xl font-black text-amber-500 font-mono tracking-tight">
            {stationStats.reserved || 0}
          </div>
          <div className="text-[10px] dark:text-slate-500 text-slate-500 mt-1">
            Advance bookings confirmed
          </div>
        </div>

        {/* Pending Payments */}
        <div className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl dark:bg-dark-850 bg-white border dark:border-slate-800 border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs dark:text-slate-400 text-slate-500 mb-1">
            <span>Pending Credit</span>
            <AlertCircle className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-lg sm:text-xl font-black text-rose-500 font-mono tracking-tight">
            {formatINR(stats.todayPendingPayments || 0)}
          </div>
          <div className="text-[10px] dark:text-slate-500 text-slate-500 mt-1">
            Pay-later / credit balances
          </div>
        </div>
      </div>

      {/* Quick Customer Invoice Bar (Matching GameBiller reference) */}
      <div className="rounded-xl dark:bg-dark-850 bg-white border dark:border-slate-800 border-slate-200 p-3.5 sm:p-4 shadow-sm">
        <label className="block text-xs font-semibold dark:text-slate-300 text-slate-700 mb-1.5">
          Customer Name
        </label>
        <div className="relative">
          <div className="relative flex items-center">
            <input
              type="text"
              value={customerSearch}
              onChange={(e) => {
                setCustomerSearch(e.target.value);
                setShowCustomerDropdown(true);
              }}
              onFocus={() => setShowCustomerDropdown(true)}
              placeholder="ENTER OR SEARCH CUSTOMER NAME"
              className="w-full px-3.5 py-2.5 rounded-lg border dark:border-slate-700 border-slate-300 dark:bg-dark-900 bg-white dark:text-white text-slate-900 placeholder:text-slate-400 dark:placeholder:text-slate-500 uppercase text-xs sm:text-sm font-semibold tracking-wider focus:outline-none focus:ring-2 focus:ring-blue-500 transition shadow-inner"
            />
            {customerSearch && (
              <button
                onClick={() => setCustomerSearch('')}
                className="absolute right-3 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                &times;
              </button>
            )}
          </div>

          {/* Customer Search Autocomplete Popup */}
          {showCustomerDropdown && filteredCustomerSuggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 z-30 dark:bg-dark-900 bg-white border dark:border-slate-700 border-slate-200 rounded-xl shadow-xl overflow-hidden py-1">
              {filteredCustomerSuggestions.map(cust => (
                <div
                  key={cust.id}
                  onClick={() => {
                    setCustomerSearch(cust.name);
                    setShowCustomerDropdown(false);
                  }}
                  className="px-3.5 py-2 hover:dark:bg-slate-800 hover:bg-slate-100 cursor-pointer flex items-center justify-between text-xs"
                >
                  <div className="font-semibold dark:text-white text-slate-900 flex items-center gap-2">
                    <UserCheck className="w-3.5 h-3.5 text-blue-500" />
                    <span>{cust.name}</span>
                  </div>
                  <span className="text-slate-400 text-[11px] font-mono">{cust.phone}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={handleGenerateInvoice}
          disabled={!customerSearch && !hasActiveBilling}
          className={`w-full mt-2.5 py-2.5 px-4 rounded-lg font-bold text-xs sm:text-sm transition flex items-center justify-center gap-1.5 ${
            customerSearch || hasActiveBilling
              ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-md active:scale-98 cursor-pointer'
              : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
          }`}
        >
          <Receipt className="w-4 h-4" />
          <span>Generate Invoice</span>
        </button>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none w-full sm:w-auto">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
              selectedCategory === 'all'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                : 'dark:bg-dark-850 bg-white dark:text-slate-400 text-slate-600 hover:dark:text-white hover:text-slate-900 border dark:border-slate-800 border-slate-200 shadow-sm'
            }`}
          >
            All Stations ({stations.length})
          </button>
          {categories.map(c => {
            const count = stations.filter(s => s.category_id === c.id).length;
            const isSel = selectedCategory === c.id;
            return (
              <button
                key={c.id}
                onClick={() => setSelectedCategory(c.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition whitespace-nowrap flex items-center gap-1.5 ${
                  isSel
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                    : 'dark:bg-dark-850 bg-white dark:text-slate-400 text-slate-600 hover:dark:text-white hover:text-slate-900 border dark:border-slate-800 border-slate-200 shadow-sm'
                }`}
              >
                <span>{c.name}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isSel ? 'bg-black/30 text-white' : 'dark:bg-slate-800 bg-slate-200 dark:text-slate-300 text-slate-700'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Status Legend */}
        <div className="hidden lg:flex items-center gap-3 text-[11px] dark:text-slate-400 text-slate-500 shrink-0">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-slate-400" /> Available</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Playing</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400" /> Paused</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-cyan-400" /> Billing Required</span>
        </div>
      </div>

      {/* Gaming Station Cards Grid (Strict Mobile: 1 Col, Tablet: 2 Cols, Desktop: 3-4 Cols) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredStations.map(station => {
          const isPlaying = station.status === 'playing';
          const isPaused = station.status === 'paused';
          const isAvailable = station.status === 'available';
          const isBilling = station.status === 'billing_required';
          const isReserved = station.status === 'reserved';
          const isDetailsOpen = Boolean(expandedDetails[station.id]);

          const playersCount = stationPlayerCounts[station.id] || station.session_player_count || 1;

          // Status dot color
          let statusBulletColor = 'text-slate-400';
          if (isPlaying) statusBulletColor = 'text-emerald-500';
          else if (isPaused) statusBulletColor = 'text-amber-400';
          else if (isBilling) statusBulletColor = 'text-cyan-400';
          else if (isReserved) statusBulletColor = 'text-amber-500';

          return (
            <div key={station.id} className="flex flex-col">
              {/* Top Toggle Switch Aligned on Right: Stop timer [toggle switch] */}
              <div className="flex items-center justify-end gap-2 mb-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium select-none pr-1">
                <span>Stop timer</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isPlaying || isPaused}
                  onClick={() => {
                    if (isPlaying || isPaused) {
                      handleStopSession(station.current_session_id, station);
                    } else if (isAvailable) {
                      handleStartSession(station.id);
                    }
                  }}
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    isPlaying || isPaused ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                  title={isPlaying || isPaused ? 'Click to stop timer and bill' : 'Click to start timer'}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                      isPlaying || isPaused ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Station Card (Matching Reference: white/dark card, rounded-2xl, clean border) */}
              <div className="rounded-2xl dark:bg-dark-850 bg-white border dark:border-slate-800 border-slate-200 p-4 shadow-sm flex flex-col justify-between transition-all duration-200 hover:shadow-md">
                <div>
                  {/* Card Header: Bullet Dot + Station Title */}
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-base font-black ${statusBulletColor}`}>&bull;</span>
                    <h3 className="font-bold dark:text-white text-slate-900 text-sm sm:text-base leading-tight truncate">
                      {station.name}
                    </h3>
                  </div>

                  {/* Central Inset Box: Digital Clock Timer */}
                  <div className="rounded-xl bg-slate-50 dark:bg-dark-900/90 border dark:border-slate-800 border-slate-200 py-4 sm:py-5 px-3 text-center my-3 shadow-inner">
                    <div className="font-mono text-3xl sm:text-4xl font-extrabold tracking-wider dark:text-white text-slate-900">
                      {isPlaying || isPaused
                        ? formatDuration(station.playingSeconds || 0)
                        : '00:00:00'}
                    </div>
                    {isPaused && (
                      <div className="text-[10px] uppercase font-bold tracking-widest text-amber-500 mt-1 animate-pulse">
                        PAUSED
                      </div>
                    )}
                    {isBilling && (
                      <div className="text-[10px] uppercase font-bold tracking-widest text-cyan-500 mt-1">
                        SESSION COMPLETED &bull; READY TO BILL
                      </div>
                    )}
                  </div>

                  {/* 4-Tactile Action Buttons Row (Start | Pause | Done | Reset) */}
                  <div className="grid grid-cols-4 gap-1.5 sm:gap-2 my-2.5">
                    {/* [ Start ] */}
                    {isPaused ? (
                      <button
                        onClick={() => handleResumeSession(station.current_session_id)}
                        className="py-2 px-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-sm transition active:scale-95 flex items-center justify-center gap-1"
                      >
                        <Play className="w-3 h-3 fill-white" />
                        <span>Resume</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => isAvailable && handleStartSession(station.id)}
                        disabled={!isAvailable}
                        className={`py-2 px-1 rounded-lg font-bold text-xs shadow-sm transition active:scale-95 flex items-center justify-center gap-1 ${
                          isAvailable
                            ? 'bg-blue-600 hover:bg-blue-500 text-white cursor-pointer'
                            : 'bg-slate-100 dark:bg-dark-900 text-slate-400 dark:text-slate-600 cursor-not-allowed opacity-60'
                        }`}
                      >
                        <Play className="w-3 h-3 fill-current" />
                        <span>Start</span>
                      </button>
                    )}

                    {/* [ Pause ] */}
                    <button
                      onClick={() => isPlaying && handlePauseSession(station.current_session_id)}
                      disabled={!isPlaying}
                      className={`py-2 px-1 rounded-lg font-semibold text-xs border transition active:scale-95 flex items-center justify-center gap-1 ${
                        isPlaying
                          ? 'bg-slate-100 hover:bg-slate-200 dark:bg-dark-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200/80 dark:border-slate-700/80 cursor-pointer'
                          : 'bg-slate-100/60 dark:bg-dark-900/60 text-slate-400 dark:text-slate-600 border-transparent cursor-not-allowed opacity-50'
                      }`}
                    >
                      <Pause className="w-3 h-3" />
                      <span>Pause</span>
                    </button>

                    {/* [ Done ] */}
                    <button
                      onClick={() => (isPlaying || isPaused || isBilling) && handleStopSession(station.current_session_id, station)}
                      disabled={isAvailable}
                      className={`py-2 px-1 rounded-lg font-semibold text-xs border transition active:scale-95 flex items-center justify-center gap-1 ${
                        (isPlaying || isPaused || isBilling)
                          ? 'bg-slate-100 hover:bg-slate-200 dark:bg-dark-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200/80 dark:border-slate-700/80 cursor-pointer'
                          : 'bg-slate-100/60 dark:bg-dark-900/60 text-slate-400 dark:text-slate-600 border-transparent cursor-not-allowed opacity-50'
                      }`}
                    >
                      <Square className="w-3 h-3 fill-current" />
                      <span>Done</span>
                    </button>

                    {/* [ Reset ] */}
                    <button
                      onClick={() => {
                        if (isPlaying || isPaused) {
                          openTransferModal(station);
                        } else {
                          addToast('Station is already idle.', 'info');
                        }
                      }}
                      className="py-2 px-1 rounded-lg font-semibold text-xs border bg-slate-100 hover:bg-slate-200 dark:bg-dark-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200/80 dark:border-slate-700/80 transition active:scale-95 flex items-center justify-center gap-1"
                    >
                      <ArrowRightLeft className="w-3 h-3" />
                      <span>Reset</span>
                    </button>
                  </div>

                  {/* Players & Details Accordion Row */}
                  <div className="flex items-center justify-between text-xs py-1.5 dark:text-slate-400 text-slate-600">
                    {/* Left: Players Badge / Selector */}
                    <button
                      onClick={() => isAvailable && cyclePlayerCount(station.id, station.session_player_count)}
                      className={`flex items-center gap-1 px-2 py-0.5 rounded-md font-semibold transition ${
                        isAvailable
                          ? 'hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer text-slate-700 dark:text-slate-200'
                          : 'text-slate-500'
                      }`}
                      title={isAvailable ? 'Click to cycle player count' : 'Active players in session'}
                    >
                      <Users className="w-3.5 h-3.5 text-blue-500" />
                      <span>{playersCount}P</span>
                    </button>

                    {/* Right: Details Accordion Toggle Button */}
                    <button
                      onClick={() => toggleDetails(station.id)}
                      className="flex items-center gap-1 text-slate-500 hover:text-slate-800 dark:hover:text-white font-medium transition cursor-pointer select-none"
                    >
                      <span>Details</span>
                      {isDetailsOpen ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  {/* Expandable Details Drawer */}
                  {isDetailsOpen && (
                    <div className="mt-2 pt-2 border-t dark:border-slate-800 border-slate-100 text-xs space-y-2 animate-fadeIn">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Rate Card:</span>
                        <span className="font-bold text-blue-600 dark:text-blue-400">{formatINR(station.hourly_rate)}/hr</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Customer:</span>
                        <span className="font-medium dark:text-slate-200 text-slate-700 truncate max-w-[140px]">
                          {station.customer_name || 'Walk-in Guest'}
                        </span>
                      </div>

                      {/* Quick action buttons in details */}
                      <div className="grid grid-cols-3 gap-1.5 pt-1 text-[11px]">
                        <button
                          onClick={() => openAddFnbModal(station)}
                          className="py-1 px-1.5 rounded-lg dark:bg-dark-900 bg-slate-100 hover:dark:bg-dark-800 hover:bg-slate-200 border dark:border-slate-800 border-slate-200 dark:text-slate-300 text-slate-700 flex items-center justify-center gap-1"
                          title="Add snacks or beverages"
                        >
                          <Coffee className="w-3 h-3 text-amber-500" />
                          <span>+Snacks</span>
                        </button>
                        <button
                          onClick={() => openTransferModal(station)}
                          className="py-1 px-1.5 rounded-lg dark:bg-dark-900 bg-slate-100 hover:dark:bg-dark-800 hover:bg-slate-200 border dark:border-slate-800 border-slate-200 dark:text-slate-300 text-slate-700 flex items-center justify-center gap-1"
                          title="Transfer to another station"
                        >
                          <ArrowRightLeft className="w-3 h-3 text-blue-500" />
                          <span>Transfer</span>
                        </button>
                        <button
                          onClick={() => openQrModal(station)}
                          className="py-1 px-1.5 rounded-lg dark:bg-dark-900 bg-slate-100 hover:dark:bg-dark-800 hover:bg-slate-200 border dark:border-slate-800 border-slate-200 dark:text-slate-300 text-slate-700 flex items-center justify-center gap-1"
                          title="Open Customer Live QR"
                        >
                          <QrCode className="w-3.5 h-3.5 text-cyan-500" />
                          <span>QR</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer Cost Row: Cost: [left] | ₹0.00 [right] */}
                <div className="pt-2.5 mt-2 border-t dark:border-slate-800 border-slate-100 flex items-center justify-between">
                  <span className="text-sm font-semibold dark:text-slate-400 text-slate-500">Cost:</span>
                  <div className="text-xl sm:text-2xl font-bold font-mono dark:text-white text-slate-900">
                    {formatINR(station.liveCharge || 0)}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
