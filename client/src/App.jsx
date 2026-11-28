import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import TrialBanner from './components/TrialBanner';
import { LayoutDashboard, Gamepad2, Clock, Receipt, Menu } from 'lucide-react';

// Views
import DashboardView from './views/DashboardView';
import StationsView from './views/StationsView';
import LiveSessionsView from './views/LiveSessionsView';
import BillingPosView from './views/BillingPosView';
import CustomersView from './views/CustomersView';
import MembershipsView from './views/MembershipsView';
import BookingsView from './views/BookingsView';
import InventoryView from './views/InventoryView';
import TournamentsView from './views/TournamentsView';
import StaffView from './views/StaffView';
import ExpensesView from './views/ExpensesView';
import IncomeView from './views/IncomeView';
import ReportsView from './views/ReportsView';
import CashRegisterView from './views/CashRegisterView';
import ActivityLogsView from './views/ActivityLogsView';
import SettingsView from './views/SettingsView';
import SubscriptionView from './views/SubscriptionView';
import CustomerLiveView from './views/CustomerLiveView';
import LoginView from './views/LoginView';

// Modals
import StartSessionModal from './components/modals/StartSessionModal';
import StopBillingModal from './components/modals/StopBillingModal';
import AddFnbModal from './components/modals/AddFnbModal';
import TransferStationModal from './components/modals/TransferStationModal';
import ThermalReceiptModal from './components/modals/ThermalReceiptModal';
import StaffPinModal from './components/modals/StaffPinModal';
import ShiftCloseModal from './components/modals/ShiftCloseModal';
import CustomerQrModal from './components/modals/CustomerQrModal';
import SubscriptionModal from './components/modals/SubscriptionModal';
import SubscriptionInvoiceModal from './components/modals/SubscriptionInvoiceModal';

function MainApp() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const { currentUser, notifications, mobileMenuOpen, setMobileMenuOpen, stations } = useApp();

  // Check if this is a live customer view URL: /live or /live/:token
  const path = window.location.pathname;
  if (path === '/live' || path === '/live/') {
    return <CustomerLiveView token="overview" />;
  }
  if (path.startsWith('/live/')) {
    const token = path.replace('/live/', '');
    return <CustomerLiveView token={token} />;
  }

  // Security Gate: require staff login for admin & POS system
  if (!currentUser) {
    return <LoginView />;
  }

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard': return <DashboardView onNavigatePos={() => setActiveTab('pos')} />;
      case 'stations': return <StationsView />;
      case 'sessions': return <LiveSessionsView />;
      case 'pos': return <BillingPosView />;
      case 'customers': return <CustomersView />;
      case 'memberships': return <MembershipsView />;
      case 'bookings': return <BookingsView />;
      case 'inventory': return <InventoryView />;
      case 'tournaments': return <TournamentsView />;
      case 'staff': return <StaffView />;
      case 'expenses': return <ExpensesView />;
      case 'income': return <IncomeView />;
      case 'reports': return <ReportsView />;
      case 'cashier': return <CashRegisterView />;
      case 'subscription': return <SubscriptionView />;
      case 'logs': return <ActivityLogsView />;
      case 'settings': return <SettingsView />;
      default: return <DashboardView />;
    }
  };

  return (
    <div className="flex h-screen dark:bg-dark-900 bg-slate-100 dark:text-slate-100 text-slate-800 overflow-hidden font-sans transition-colors duration-200">
      {/* Desktop Sidebar (visible only on large screens >= 1024px) */}
      <div className="hidden lg:flex shrink-0">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      </div>

      {/* Mobile Slide-over Drawer (visible on mobile/tablet when mobileMenuOpen is true) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          {/* Darkened Backdrop Overlay */}
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />
          {/* Slide-out Sidebar Drawer */}
          <div className="relative w-72 max-w-[85vw] h-full shadow-2xl flex flex-col z-10 animate-slideRight">
            <Sidebar
              activeTab={activeTab}
              setActiveTab={(tab) => {
                setActiveTab(tab);
                setMobileMenuOpen(false);
              }}
              onClose={() => setMobileMenuOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Trial Banner (Matching GameBiller reference) */}
        <TrialBanner onNavigateSubscription={() => setActiveTab('subscription')} />

        {/* Top Header */}
        <Header />

        {/* View Content (with bottom padding on mobile for the bottom nav bar) */}
        <main className="flex-1 overflow-y-auto pb-20 lg:pb-0 dark:bg-dark-900 bg-slate-50 transition-colors duration-200">
          {renderActiveView()}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (Gold Standard for GameBiller / Mobile POS) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 dark:bg-dark-950/95 bg-white/95 backdrop-blur-lg border-t dark:border-slate-800 border-slate-200 px-2 py-1.5 flex items-center justify-around select-none shadow-xl">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition ${
            activeTab === 'dashboard'
              ? 'dark:text-cyan-400 text-cyan-600 font-bold'
              : 'dark:text-slate-400 text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span className="text-[10px]">Dashboard</span>
        </button>

        <button
          onClick={() => setActiveTab('stations')}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition relative ${
            activeTab === 'stations'
              ? 'dark:text-cyan-400 text-cyan-600 font-bold'
              : 'dark:text-slate-400 text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Gamepad2 className="w-5 h-5" />
          <span className="text-[10px]">Stations</span>
          {stations?.length > 0 && (
            <span className="absolute top-0.5 right-2 w-2 h-2 rounded-full bg-cyan-500" />
          )}
        </button>

        <button
          onClick={() => setActiveTab('sessions')}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition relative ${
            activeTab === 'sessions'
              ? 'dark:text-cyan-400 text-cyan-600 font-bold'
              : 'dark:text-slate-400 text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Clock className="w-5 h-5" />
          <span className="text-[10px]">Live Play</span>
        </button>

        <button
          onClick={() => setActiveTab('pos')}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition relative ${
            activeTab === 'pos'
              ? 'dark:text-cyan-400 text-cyan-600 font-bold'
              : 'dark:text-slate-400 text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Receipt className="w-5 h-5" />
          <span className="text-[10px]">Billing</span>
        </button>

        <button
          onClick={() => setMobileMenuOpen(true)}
          className="flex flex-col items-center gap-1 py-1 px-3 rounded-xl dark:text-slate-400 text-slate-500 hover:text-cyan-500 transition"
        >
          <Menu className="w-5 h-5" />
          <span className="text-[10px]">All Menus</span>
        </button>
      </div>

      {/* Global Modals */}
      <StartSessionModal />
      <StopBillingModal />
      <AddFnbModal />
      <TransferStationModal />
      <ThermalReceiptModal />
      <StaffPinModal />
      <ShiftCloseModal />
      <CustomerQrModal />
      <SubscriptionModal />
      <SubscriptionInvoiceModal />

      {/* Global Toast Notifications Container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none">
        {notifications.map(n => (
          <div
            key={n.id}
            className={`px-4 py-3 rounded-2xl shadow-2xl border text-xs font-semibold backdrop-blur-md pointer-events-auto transition-all animate-slideUp flex items-center gap-2.5 ${
              n.type === 'success'
                ? 'bg-emerald-950/90 border-emerald-500/50 text-emerald-200'
                : n.type === 'error'
                ? 'bg-rose-950/90 border-rose-500/50 text-rose-200'
                : 'bg-dark-850/95 border-cyan-500/40 text-cyan-200'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-current shrink-0 animate-pulse" />
            <span>{n.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error('App ErrorBoundary caught:', error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-dark-950 flex flex-col items-center justify-center p-6 text-white text-center font-sans">
          <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 text-3xl mb-4">
            ⚠️
          </div>
          <h2 className="text-xl font-bold mb-2">Something went wrong</h2>
          <p className="text-slate-400 text-sm max-w-md mb-6">
            The application encountered a display error: {this.state.error?.message || 'Unknown error'}
          </p>
          <button
            onClick={() => {
              localStorage.removeItem('apexplay_user');
              window.location.reload();
            }}
            className="px-6 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-dark-950 font-bold text-sm transition"
          >
            Reset Session & Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <MainApp />
      </AppProvider>
    </ErrorBoundary>
  );
}
