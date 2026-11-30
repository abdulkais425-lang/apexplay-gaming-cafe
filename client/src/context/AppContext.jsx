import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('apexplay_user');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  const loginUser = (user, remember = true) => {
    setCurrentUser(user);
    if (remember) {
      try {
        localStorage.setItem('apexplay_user', JSON.stringify(user));
      } catch (e) {}
    }
  };

  const logoutUser = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem('apexplay_user');
    } catch (e) {}
    addToast('Terminal locked. Logged out successfully.', 'info');
  };

  const [activeShift, setActiveShift] = useState(null);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [stations, setStations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [rateCards, setRateCards] = useState([]);
  const [products, setProducts] = useState([]);
  const [settings, setSettings] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [pendingOrders, setPendingOrders] = useState([]);
  const [notifications, setNotifications] = useState([]);

  // Theme: 'dark' (default cyber mode) or 'light' (clean counter mode)
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('apexplay_theme');
      return saved ? saved : 'dark';
    } catch (e) {
      return 'dark';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('apexplay_theme', theme);
    } catch (e) {}
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  // Mobile navigation drawer state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Active Modals state
  const [modalState, setModalState] = useState({
    startSessionStation: null,
    stopSessionSession: null,
    transferSession: null,
    addFnbSession: null,
    thermalReceiptInvoice: null,
    staffPinModalOpen: false,
    shiftModalOpen: false,
    customerQrModalSession: null,
    subscriptionModalOpen: false,
    subscriptionInvoiceModalData: null
  });

  // Toast notification
  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random().toString(36).substring(2, 6);
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 4500);
  }, []);

  // Fetch initial core data
  const refreshAll = useCallback(async () => {
    try {
      const [statsRes, stationsRes, catsRes, ratesRes, prodsRes, settRes, shiftRes, subRes] = await Promise.all([
        fetch('/api/dashboard/stats').then(r => r.json()),
        fetch('/api/stations').then(r => r.json()),
        fetch('/api/categories').then(r => r.json()),
        fetch('/api/rate-cards').then(r => r.json()),
        fetch('/api/products').then(r => r.json()),
        fetch('/api/settings').then(r => r.json()),
        fetch('/api/shifts/active').then(r => r.json()),
        fetch('/api/subscription').then(r => r.json())
      ]);

      if (statsRes.success) setDashboardStats(statsRes.data);
      if (stationsRes.success) setStations(stationsRes.data);
      if (catsRes.success) setCategories(catsRes.data);
      if (ratesRes.success) setRateCards(ratesRes.data);
      if (prodsRes.success) setProducts(ratesRes.data ? prodsRes.data : []);
      if (settRes.success) setSettings(settRes.data);
      if (shiftRes.success) setActiveShift(shiftRes.data);
      if (subRes.success) setSubscription(subRes.data);
    } catch (err) {
      console.error('Failed to load initial data:', err);
    }
  }, []);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  // WebSocket Connection
  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.port === '3000' ? `${window.location.hostname}:5000` : window.location.host;
    const wsUrl = `${protocol}//${host}`;
    let ws = null;
    let reconnectTimeout = null;

    function connect() {
      try {
        ws = new WebSocket(wsUrl);

        ws.onopen = () => {
          // Connected
        };

        ws.onmessage = (event) => {
          try {
            const msg = JSON.parse(event.data);
            if (msg.type === 'SESSION_STARTED' || msg.type === 'SESSION_STOPPED' || 
                msg.type === 'SESSION_PAUSED' || msg.type === 'SESSION_RESUMED' || 
                msg.type === 'SESSION_TRANSFERRED' || msg.type === 'STATION_UPDATED') {
              // Refresh stations & stats
              fetch('/api/stations').then(r => r.json()).then(res => {
                if (res.success) setStations(res.data);
              });
              fetch('/api/dashboard/stats').then(r => r.json()).then(res => {
                if (res.success) setDashboardStats(res.data);
              });
            } else if (msg.type === 'CUSTOMER_ORDER_PLACED') {
              addToast(`🔔 New Order from Station ${msg.data.stationId}: ${msg.data.quantity}x ${msg.data.productName}`, 'info');
              setPendingOrders(prev => [...prev, msg.data]);
            } else if (msg.type === 'SUBSCRIPTION_UPDATED') {
              fetch('/api/subscription').then(r => r.json()).then(res => {
                if (res.success) setSubscription(res.data);
              });
            } else if (msg.type === 'BUSINESS_NAME_UPDATED') {
              setSettings(prev => ({ ...prev, name: msg.data.name }));
            }
          } catch (e) {
            // ignore non-json
          }
        };

        ws.onclose = () => {
          reconnectTimeout = setTimeout(connect, 3000);
        };

        ws.onerror = () => {
          ws.close();
        };
      } catch (e) {
        reconnectTimeout = setTimeout(connect, 3000);
      }
    }

    connect();

    return () => {
      if (ws) ws.close();
      if (reconnectTimeout) clearTimeout(reconnectTimeout);
    };
  }, [addToast]);

  // Live timer tick every second for active stations
  useEffect(() => {
    const interval = setInterval(() => {
      setStations(prevStations => {
        return prevStations.map(station => {
          if (station.status === 'playing' && station.session_start_time) {
            const startMs = new Date(station.session_start_time).getTime();
            const nowMs = Date.now();
            let totalElapsedSec = Math.max(0, Math.floor((nowMs - startMs) / 1000));
            let pausedSec = station.pausedSeconds || station.total_paused_seconds || 0;
            
            if (station.is_paused && station.last_pause_time) {
              const pauseMs = new Date(station.last_pause_time).getTime();
              pausedSec += Math.max(0, Math.floor((nowMs - pauseMs) / 1000));
            }

            const playingSec = Math.max(0, totalElapsedSec - pausedSec);
            const billableMinutes = playingSec / 60;
            const hourlyRate = station.hourly_rate || 120;
            const liveCharge = Math.round(((billableMinutes / 60) * hourlyRate) * 100) / 100;

            return {
              ...station,
              elapsedSeconds: totalElapsedSec,
              pausedSeconds: pausedSec,
              playingSeconds: playingSec,
              liveCharge
            };
          }
          return station;
        });
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Quick Action Handlers
  const handleStartSession = async (stationId) => {
    const station = stations.find(s => s.id === stationId);
    setModalState(prev => ({ ...prev, startSessionStation: station }));
  };

  const handlePauseSession = async (sessionId) => {
    try {
      const res = await fetch(`/api/sessions/${sessionId}/pause`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ staff_id: currentUser.id, staff_name: currentUser.name })
      }).then(r => r.json());

      if (res.success) {
        addToast('Session paused successfully.', 'info');
        refreshAll();
      } else {
        addToast(res.error || 'Failed to pause session.', 'error');
      }
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleResumeSession = async (sessionId) => {
    try {
      const res = await fetch(`/api/sessions/${sessionId}/resume`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ staff_id: currentUser.id, staff_name: currentUser.name })
      }).then(r => r.json());

      if (res.success) {
        addToast('Session resumed successfully.', 'success');
        refreshAll();
      } else {
        addToast(res.error || 'Failed to resume session.', 'error');
      }
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleStopSession = async (sessionId, station) => {
    try {
      const res = await fetch(`/api/sessions/${sessionId}/stop`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ staff_id: currentUser.id, staff_name: currentUser.name })
      }).then(r => r.json());

      if (res.success) {
        addToast('Session stopped. Ready for billing.', 'success');
        refreshAll();
        // Open Stop / Billing Modal
        setModalState(prev => ({
          ...prev,
          stopSessionSession: {
            ...res.data,
            station
          }
        }));
      } else {
        addToast(res.error || 'Failed to stop session.', 'error');
      }
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const openTransferModal = (station) => {
    setModalState(prev => ({ ...prev, transferSession: station }));
  };

  const openAddFnbModal = (station) => {
    setModalState(prev => ({ ...prev, addFnbSession: station }));
  };

  const openThermalReceipt = (invoice) => {
    setModalState(prev => ({ ...prev, thermalReceiptInvoice: invoice }));
  };

  const openQrModal = (station) => {
    setModalState(prev => ({ ...prev, customerQrModalSession: station }));
  };

  const openSubscriptionModal = () => {
    setModalState(prev => ({ ...prev, subscriptionModalOpen: true }));
  };

  const openSubscriptionInvoice = (invoice) => {
    setModalState(prev => ({ ...prev, subscriptionInvoiceModalData: invoice }));
  };

  const handleStartTrial = async () => {
    try {
      const res = await fetch('/api/subscription/start-trial', { method: 'POST' }).then(r => r.json());
      if (res.success) {
        addToast(res.message, 'success');
        refreshAll();
      } else {
        addToast(res.error || 'Failed to start trial.', 'error');
      }
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleResetTrial = async () => {
    try {
      const res = await fetch('/api/subscription/reset-trial', { method: 'POST' }).then(r => r.json());
      if (res.success) {
        addToast(res.message, 'info');
        refreshAll();
      } else {
        addToast(res.error || 'Failed to reset trial.', 'error');
      }
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const updateBusinessName = async (newName) => {
    try {
      const res = await fetch('/api/business/name', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName })
      }).then(r => r.json());
      if (res.success) {
        setSettings(prev => ({ ...prev, name: res.name }));
        addToast(`Business name updated to "${res.name}"`, 'success');
        refreshAll();
        return true;
      } else {
        addToast(res.error || 'Failed to update business name', 'error');
        return false;
      }
    } catch (err) {
      addToast(err.message, 'error');
      return false;
    }
  };

  const createStation = async (stationData) => {
    try {
      const res = await fetch('/api/stations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(stationData)
      }).then(r => r.json());
      if (res.success) {
        addToast(`Station "${stationData.name}" created successfully!`, 'success');
        refreshAll();
        return true;
      } else {
        addToast(res.error || 'Failed to create station', 'error');
        return false;
      }
    } catch (err) {
      addToast(err.message, 'error');
      return false;
    }
  };

  const updateStation = async (id, stationData) => {
    try {
      const res = await fetch(`/api/stations/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(stationData)
      }).then(r => r.json());
      if (res.success) {
        addToast('Station updated successfully!', 'success');
        refreshAll();
        return true;
      } else {
        addToast(res.error || 'Failed to update station', 'error');
        return false;
      }
    } catch (err) {
      addToast(err.message, 'error');
      return false;
    }
  };

  const deleteStation = async (id) => {
    try {
      const res = await fetch(`/api/stations/${id}`, {
        method: 'DELETE'
      }).then(r => r.json());
      if (res.success) {
        addToast(res.message || 'Station deleted successfully.', 'success');
        refreshAll();
        return true;
      } else {
        addToast(res.error || 'Failed to delete station', 'error');
        return false;
      }
    } catch (err) {
      addToast(err.message, 'error');
      return false;
    }
  };

  const createCategory = async (catData) => {
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(catData)
      }).then(r => r.json());
      if (res.success) {
        addToast(`Category "${catData.name}" created!`, 'success');
        refreshAll();
        return true;
      } else {
        addToast(res.error || 'Failed to create category', 'error');
        return false;
      }
    } catch (err) {
      addToast(err.message, 'error');
      return false;
    }
  };

  const closeModals = () => {
    setModalState({
      startSessionStation: null,
      stopSessionSession: null,
      transferSession: null,
      addFnbSession: null,
      thermalReceiptInvoice: null,
      staffPinModalOpen: false,
      shiftModalOpen: false,
      customerQrModalSession: null,
      subscriptionModalOpen: false,
      subscriptionInvoiceModalData: null
    });
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      setCurrentUser,
      loginUser,
      logoutUser,
      activeShift,
      setActiveShift,
      dashboardStats,
      stations,
      categories,
      rateCards,
      products,
      settings,
      subscription,
      pendingOrders,
      setPendingOrders,
      notifications,
      addToast,
      refreshAll,
      modalState,
      setModalState,
      handleStartSession,
      handlePauseSession,
      handleResumeSession,
      handleStopSession,
      openTransferModal,
      openAddFnbModal,
      openThermalReceipt,
      openQrModal,
      openSubscriptionModal,
      openSubscriptionInvoice,
      handleStartTrial,
      handleResetTrial,
      updateBusinessName,
      createStation,
      updateStation,
      deleteStation,
      createCategory,
      closeModals,
      theme,
      toggleTheme,
      mobileMenuOpen,
      setMobileMenuOpen
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
