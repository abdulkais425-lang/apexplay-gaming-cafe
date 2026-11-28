import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import Header from './components/Header';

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
  const { currentUser, notifications } = useApp();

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
      case 'dashboard': return <DashboardView />;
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
    <div className="flex h-screen bg-dark-900 text-slate-100 overflow-hidden font-sans">
      {/* Sidebar Navigation */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <Header />

        {/* View Content */}
        <main className="flex-1 overflow-y-auto bg-dark-900">
          {renderActiveView()}
        </main>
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
