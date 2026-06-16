import React, { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Menu,
  Bell,
  LogOut,
  ChevronRight,
  ShieldCheck,
  CheckCircle,
  AlertOctagon,
  RefreshCw,
  Store,
  Video,
  ExternalLink,
  MessageSquare
} from "lucide-react";

import {
  Shop,
  Video as VideoType,
  Message,
  Notification,
  DashboardResponse,
  BackendMode,
  GlobalMetrics
} from "./types";

// Import modules
import Sidebar from "./components/Sidebar";
import Overview from "./components/Overview";
import Shops from "./components/Shops";
import Videos from "./components/Videos";
import FeatureFlags from "./components/FeatureFlags";
import Messaging from "./components/Messaging";
import Notifications from "./components/Notifications";
import Analytics from "./components/Analytics";
import Settings from "./components/Settings";
import Login from "./components/Login";
import Verification from "./components/Verification";

export default function App() {
  // Session Access Controls
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [jwtToken, setJwtToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Layout states
  const [currentTab, setCurrentTab] = useState<string>("dashboard");
  const [activeSidebar, setActiveSidebar] = useState<boolean>(false);

  // Configuration settings
  const [platformName, setPlatformName] = useState<string>("Esmarc");
  const [supportEmail, setSupportEmail] = useState<string>("Lema@esmarc.com");
  const [apiBaseUrl, setApiBaseUrl] = useState<string>("https://esmarc-backend-mvp.onrender.com");
  const [backendMode, setBackendMode] = useState<BackendMode>("demo");

  // Operational datasets
  const [shops, setShops] = useState<Shop[]>([]);
  const [videos, setVideos] = useState<VideoType[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [analyticsData, setAnalyticsData] = useState<DashboardResponse | null>(null);

  // Global triggers / state locks
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [globalSelectedShopId, setGlobalSelectedShopId] = useState<string | null>(null);
  const [globalRecipientId, setGlobalRecipientId] = useState<string | null>(null);

  // Recover token from storage on boot load
  useEffect(() => {
    const savedToken = localStorage.getItem("esmarc_admin_token");
    const savedUser = localStorage.getItem("esmarc_admin_user");
    const savedUrl = localStorage.getItem("esmarc_api_url");
    const savedMode = localStorage.getItem("esmarc_backend_mode");

    if (savedToken && savedUser) {
      setJwtToken(savedToken);
      setCurrentUser(JSON.parse(savedUser));
      setIsLoggedIn(true);
    }
    if (savedUrl) setApiBaseUrl(savedUrl);
    if (savedMode) setBackendMode(savedMode as BackendMode);
  }, []);

  // Save Config params to disk
  useEffect(() => {
    localStorage.setItem("esmarc_api_url", apiBaseUrl);
    localStorage.setItem("esmarc_backend_mode", backendMode);
  }, [apiBaseUrl, backendMode]);

  // Toast auto-fader fader effect
  const handleTriggerToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => {
        setToastMessage(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  // Global Auth login success handler
  const handleLoginSuccess = (token: string, user: any) => {
    setJwtToken(token);
    setCurrentUser(user);
    setIsLoggedIn(true);
    localStorage.setItem("esmarc_admin_token", token);
    localStorage.setItem("esmarc_admin_user", JSON.stringify(user));
    handleTriggerToast(`Authentication success. Welcome Lema! Mode: ${backendMode.toUpperCase()}`);
  };

  // Sign out triggers
  const handleLogout = () => {
    setIsLoggedIn(false);
    setJwtToken(null);
    setCurrentUser(null);
    localStorage.removeItem("esmarc_admin_token");
    localStorage.removeItem("esmarc_admin_user");
    setCurrentTab("dashboard");
    handleTriggerToast("Signout complete. Session garbage-collected.");
  };

  // Helper fetcher wrapper targeting Express or Live Proxy depending on Mode State
  const executeApiQuery = useCallback(async (endpoint: string, options: RequestInit = {}) => {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "X-Backend-Mode": backendMode,
      ...(jwtToken ? { "Authorization": `Bearer ${jwtToken}` } : {}),
      ...(options.headers as Record<string, string> || {})
    };

    const response = await fetch(endpoint, {
      ...options,
      headers
    });

    if (!response.ok) {
      const errorContent = await response.json().catch(() => ({}));
      throw new Error(errorContent.message || `HTTP Server Fault: ${response.status}`);
    }

    return response.json();
  }, [backendMode, jwtToken]);

  // Core Data Refresher
  const syncPlatformData = useCallback(async (silent = false) => {
    if (!isLoggedIn) return;
    if (!silent) setIsLoading(true);

    try {
      // Parallelize fetches for extreme viewport load speed
      const [shopsData, videosData, notificationsData, dashboardStats] = await Promise.all([
        executeApiQuery("/api/shops"),
        executeApiQuery("/api/videos"),
        executeApiQuery("/api/notifications"),
        executeApiQuery("/api/analytics/dashboard")
      ]);

      setShops(shopsData);
      setVideos(videosData);
      setNotifications(notificationsData);
      setAnalyticsData(dashboardStats);

      // Extract conversations / pre-populate standard message streams
      // We load conversation logs for active thread participants to make it fluid
      const activeRecipient = globalRecipientId || "owner-1";
      const messagesStats = await executeApiQuery(`/api/messages/${activeRecipient}`);
      setMessages(messagesStats);

    } catch (err: any) {
      console.error("Operational sync error:", err);
      handleTriggerToast(`Sync latency noted: ${err.message}. Sandbox data active.`);
    } finally {
      setIsLoading(false);
    }
  }, [isLoggedIn, executeApiQuery, globalRecipientId, handleTriggerToast]);

  // Synchronous reload on boot / tab transitions
  useEffect(() => {
    syncPlatformData();
  }, [syncPlatformData, currentTab]);

  // Trigger Action API: Store Activation Toggling
  const handleToggleActive = async (shopId: string, currentActiveStatus: boolean) => {
    try {
      const updatedShop = await executeApiQuery(`/api/shops/${shopId}`, {
        method: "PATCH",
        body: JSON.stringify({ is_active: currentActiveStatus })
      });
      
      // Update inline state instant
      setShops(prev => prev.map(s => s.id === shopId ? { ...s, is_active: currentActiveStatus } : s));
      handleTriggerToast(`"${updatedShop.name}" is now ${currentActiveStatus ? "Active" : "Inactive"}.`);
    } catch (err: any) {
      console.error(err);
      handleTriggerToast("Failed to toggle shop active status.");
    }
  };

  // Trigger Action API: Generic Shop updates (e.g., verification statuses, agreements)
  const handlePatchShop = async (shopId: string, fields: Partial<Shop>) => {
    try {
      await executeApiQuery(`/api/shops/${shopId}`, {
        method: "PATCH",
        body: JSON.stringify(fields)
      });
      
      // Update local state instantly
      setShops(prev => prev.map(s => s.id === shopId ? { ...s, ...fields } : s));
    } catch (err: any) {
      console.error(err);
      handleTriggerToast("Failed to update shop parameters.");
      throw err;
    }
  };

  // Trigger Action API: Create New Shop (Super Admin Exclusive)
  const handleCreateShop = async (newShop: {
    name: string;
    subdomain: string;
    category: string;
    description: string;
    address: string;
    phone: string;
    owner_email: string;
  }) => {
    try {
      const result = await executeApiQuery("/api/shops", {
        method: "POST",
        body: JSON.stringify({
          ...newShop,
          logo_url: "https://images.unsplash.com/photo-1441986300917-64674bd605a5?w=200&h=200&fit=crop&q=80",
          banner_url: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1000&q=80",
          theme_color: "#007AFF",
          tagline: "High performing curated shop",
          is_active: true,
          verification_status: "verified",
          owner_name: newShop.name + " Owner",
          owner_id: "usr_" + Math.random().toString(36).substring(2, 11),
          revenue: 0,
          orders: 0,
          customers: 0,
          created_at: new Date().toISOString(),
          agreement_signed_at: new Date().toISOString(),
          feature_flags: {
            video: true,
            analytics: true,
            messaging: true,
            notifications: true
          }
        })
      });

      const savedShop: Shop = {
        id: result?.id || "shp_" + Math.random().toString(36).substring(2, 11),
        name: result?.name || newShop.name,
        subdomain: result?.subdomain || newShop.subdomain,
        category: result?.category || newShop.category,
        description: result?.description || newShop.description,
        address: result?.address || newShop.address,
        phone: result?.phone || newShop.phone,
        owner_email: result?.owner_email || newShop.owner_email,
        logo_url: result?.logo_url || "https://images.unsplash.com/photo-1441986300917-64674bd605a5?w=200&h=200&fit=crop&q=80",
        banner_url: result?.banner_url || "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1000&q=80",
        theme_color: result?.theme_color || "#007AFF",
        tagline: result?.tagline || "High performing curated shop",
        is_active: result?.is_active !== undefined ? result.is_active : true,
        verification_status: result?.verification_status || "verified",
        owner_name: result?.owner_name || (newShop.name + " Owner"),
        owner_id: result?.owner_id || "usr_owner_placeholder",
        revenue: result?.revenue || 0,
        orders: result?.orders || 0,
        customers: result?.customers || 0,
        created_at: result?.created_at || new Date().toISOString(),
        agreement_signed_at: result?.agreement_signed_at || new Date().toISOString(),
        feature_flags: result?.feature_flags || {
          video: true,
          analytics: true,
          messaging: true,
          notifications: true
        }
      };

      setShops((prev) => [savedShop, ...prev]);
      handleTriggerToast(`Store "${savedShop.name}" created and provisioned successfully!`);
    } catch (err: any) {
      console.error(err);
      handleTriggerToast(`Error creating shop: ${err.message || "Request failed"}`);
      throw err;
    }
  };

  // Trigger Action API: Feature Flag toggles
  const handleUpdateFeatureFlag = async (shopId: string, featureKey: string, enabled: boolean) => {
    try {
      await executeApiQuery("/api/feature-flags", {
        method: "POST",
        body: JSON.stringify({ shop_id: shopId, feature: featureKey, enabled })
      });

      // Update local shops state
      setShops(prev => prev.map(s => {
        if (s.id === shopId) {
          return {
            ...s,
            feature_flags: {
              ...s.feature_flags,
              [featureKey]: enabled
            }
          };
        }
        return s;
      }));

      handleTriggerToast(`Successfully updated feature "${featureKey}" status.`);
    } catch (err: any) {
      console.error(err);
      handleTriggerToast("Failed to write feature flag update.");
    }
  };

  // Trigger Action API: Send Broadcast
  const handleSendNotification = async (recipientId: string, title: string, body: string) => {
    try {
      const res = await executeApiQuery("/api/notifications", {
        method: "POST",
        body: JSON.stringify({ recipient_id: recipientId, title, body })
      });
      
      // Update notifications table list
      setNotifications(prev => [res.notification, ...prev]);
    } catch (err: any) {
      console.error(err);
      throw err;
    }
  };

  // Trigger Action API: Dispatch Chat Reply and refresh chronology
  const handleSendMessage = async (recipientId: string, messageText: string) => {
    try {
      const newMsg = await executeApiQuery("/api/messages", {
        method: "POST",
        body: JSON.stringify({ recipient_id: recipientId, message: messageText, type: "superadmin" })
      });
      
      // Update local message state instant for beautiful chat bubble reaction
      setMessages(prev => [...prev, newMsg]);
    } catch (err: any) {
      console.error(err);
      handleTriggerToast("Failed to push chat message reply.");
    }
  };

  // Trigger Action API: Video approval status patching
  const handleUpdateVideoStatus = async (videoId: string, status: "approved" | "rejected") => {
    try {
      await executeApiQuery(`/api/videos/${videoId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status })
      });

      // Update locally
      setVideos(prev => prev.map(v => v.id === videoId ? { ...v, status } : v));
      handleTriggerToast(`Video successfully updated state to "${status}".`);
    } catch (err: any) {
      console.error(err);
      handleTriggerToast("Failed to patch video status.");
    }
  };

  // Global view transitions helpers
  const handleViewShopGlobal = (shopId: string) => {
    setGlobalSelectedShopId(shopId);
    setCurrentTab("shops");
  };

  const handleOpenMessageThreadGlobal = (recipientId: string) => {
    setGlobalRecipientId(recipientId);
    setCurrentTab("messaging");
  };

  const clearGlobalSelectedShopId = () => setGlobalSelectedShopId(null);
  const clearGlobalRecipientId = () => setGlobalRecipientId(null);

  // Compute stats aggregate in cases where API returns delayed details
  const localGlobalStats = useMemo<GlobalMetrics>(() => {
    const calculatedPendingVerif = shops.filter(s => s.verification_status === "agreement_sent" || s.verification_status === "signed" || !s.verification_status || s.verification_status === "unverified").length;

    if (analyticsData && analyticsData.metrics) {
      return {
        ...analyticsData.metrics,
        pendingShopVerifications: calculatedPendingVerif
      };
    }
    // Fallback static computations
    return {
      totalActiveShops: shops.filter(s => s.is_active).length,
      totalInactiveShops: shops.filter(s => !s.is_active).length,
      totalRevenue: shops.reduce((acc, s) => acc + s.revenue, 0),
      totalOrders: shops.reduce((acc, s) => acc + s.orders, 0),
      totalCustomers: shops.reduce((acc, s) => acc + s.customers, 0),
      pendingVideosCount: videos.filter(v => v.status === "pending").length,
      revenueThisMonth: shops.reduce((acc, s) => acc + s.revenue, 0) * 0.28,
      revenueThisWeek: shops.reduce((acc, s) => acc + s.revenue, 0) * 0.082,
      pendingShopVerifications: calculatedPendingVerif
    };
  }, [shops, videos, analyticsData]);

  const topShopsFallback = useMemo(() => {
    if (analyticsData && analyticsData.topShops) {
      return analyticsData.topShops;
    }
    return [...shops].sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  }, [shops, analyticsData]);

  // Auth Protection Lock
  if (!isLoggedIn) {
    return (
      <Login
        onLoginSuccess={handleLoginSuccess}
        apiBaseUrl={apiBaseUrl}
        backendMode={backendMode}
      />
    );
  }

  // Active module switch panel renderer
  const renderTabContent = () => {
    switch (currentTab) {
      case "dashboard":
        return (
          <Overview
            metrics={localGlobalStats}
            topShops={topShopsFallback}
            onViewShop={handleViewShopGlobal}
            pendingVideoCount={videos.filter(v => v.status === "pending").length}
            navigateTab={setCurrentTab}
          />
        );
      case "shops":
        return (
          <Shops
            shops={shops}
            onToggleActive={handleToggleActive}
            onUpdateFeatureFlag={handleUpdateFeatureFlag}
            onSendDirectNotification={handleSendNotification}
            onOpenMessageThread={handleOpenMessageThreadGlobal}
            selectedShopIdFromGlobal={globalSelectedShopId}
            clearGlobalSelectedShopId={clearGlobalSelectedShopId}
            onCreateShop={handleCreateShop}
          />
        );
      case "verification":
        return (
          <Verification
            shops={shops}
            onPatchShop={handlePatchShop}
            onTriggerToast={handleTriggerToast}
          />
        );
      case "videos":
        return (
          <Videos
            videos={videos}
            onUpdateStatus={handleUpdateVideoStatus}
          />
        );
      case "features":
        return (
          <FeatureFlags
            shops={shops}
            onUpdateFeatureFlag={handleUpdateFeatureFlag}
            onTriggerToast={handleTriggerToast}
          />
        );
      case "messaging":
        return (
          <Messaging
            messages={messages}
            shops={shops}
            onSendMessage={handleSendMessage}
            selectedRecipientIdFromGlobal={globalRecipientId}
            clearGlobalRecipientId={clearGlobalRecipientId}
          />
        );
      case "notifications":
        return (
          <Notifications
            notifications={notifications}
            shops={shops}
            onSendNotification={handleSendNotification}
            onTriggerToast={handleTriggerToast}
          />
        );
      case "analytics":
        return (
          <Analytics
            analyticsData={analyticsData || {
              metrics: localGlobalStats,
              revenueTrend: [
                { date: "June 09", amount: localGlobalStats.totalRevenue * 0.11 },
                { date: "June 10", amount: localGlobalStats.totalRevenue * 0.12 },
                { date: "June 11", amount: localGlobalStats.totalRevenue * 0.13 },
                { date: "June 12", amount: localGlobalStats.totalRevenue * 0.125 },
                { date: "June 13", amount: localGlobalStats.totalRevenue * 0.14 },
                { date: "June 14", amount: localGlobalStats.totalRevenue * 0.16 },
                { date: "June 15", amount: localGlobalStats.totalRevenue * 0.17 },
              ],
              ordersByStatus: [
                { status: "Pending", count: Math.round(localGlobalStats.totalOrders * 0.08) },
                { status: "Confirmed", count: Math.round(localGlobalStats.totalOrders * 0.12) },
                { status: "Delivered", count: Math.round(localGlobalStats.totalOrders * 0.72) },
                { status: "Cancelled", count: Math.round(localGlobalStats.totalOrders * 0.08) }
              ],
              trafficSources: [
                { name: "Direct", value: 4200, percentage: 35 },
                { name: "Telegram", value: 3120, percentage: 26 },
                { name: "YouTube", value: 2160, percentage: 18 },
                { name: "TikTok", value: 1440, percentage: 12 },
                { name: "Instagram", value: 1080, percentage: 9 }
              ],
              topShops: topShopsFallback
            }}
            shops={shops}
          />
        );
      case "settings":
        return (
          <Settings
            platformName={platformName}
            setPlatformName={setPlatformName}
            supportEmail={supportEmail}
            setSupportEmail={setSupportEmail}
            backendMode={backendMode}
            setBackendMode={setBackendMode}
            apiBaseUrl={apiBaseUrl}
            setApiBaseUrl={setApiBaseUrl}
            onTriggerToast={handleTriggerToast}
          />
        );
      default:
        return <div className="text-slate-500 py-10 font-medium">Under Construction.</div>;
    }
  };

  const pendingApprovalsCount = videos.filter(v => v.status === "pending").length;
  const unreadCount = messages.filter(m => m.sender_id !== "superadmin" && !m.read).length;

  return (
    <div id="superadmin-canvas" className="min-h-screen flex bg-gray-50 font-sans text-gray-900 overflow-hidden">
      
      {/* Dynamic Toast Alerts Container */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            id="toast-alert"
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-2xl border border-gray-200 bg-white py-4 px-5 text-xs text-gray-950 shadow-xl backdrop-blur-md max-w-sm"
          >
            <CheckCircle size={15} className="text-blue-500 shrink-0" />
            <span className="font-semibold tracking-wide leading-relaxed">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation sidebar */}
      <Sidebar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        pendingVideoCount={pendingApprovalsCount}
        unreadMessageCount={unreadCount}
        activeSidebar={activeSidebar}
        setActiveSidebar={setActiveSidebar}
        onLogout={handleLogout}
      />

      {/* Main viewport area */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        
        {/* Top bar header */}
        <header id="top-bar" className="h-16 border-b border-gray-200 bg-white px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <button
              id="sidebar-toggle-btn"
              onClick={() => setActiveSidebar(true)}
              className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 md:hidden focus:outline-hidden"
            >
              <Menu size={18} />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs font-mono select-none">
              <span className="text-gray-400">Esmarc Console</span>
              <ChevronRight size={10} className="text-gray-300" />
              <span className="text-blue-500 font-bold capitalize tracking-wide">{currentTab}</span>
            </div>
          </div>

          <div className="flex items-center gap-5">
            {/* Connection badge status */}
            <div className={`hidden md:inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-mono leading-none ${
              backendMode === "live"
                ? "bg-green-50 text-green-700 border border-green-200"
                : "bg-blue-50 text-blue-700 border border-blue-200"
            }`}>
              <div className={`h-1.5 w-1.5 rounded-full ${backendMode === "live" ? "bg-green-500 animate-pulse" : "bg-blue-500"}`} />
              <span>{backendMode === "live" ? "Live API production" : "Sandbox Database"}</span>
            </div>

            {/* Sync trigger button */}
            <button
              id="top-refresh-btn"
              disabled={isLoading}
              onClick={() => syncPlatformData()}
              className="p-2 rounded-xl border border-gray-200 hover:bg-gray-100 text-gray-500 hover:text-black transition focus:outline-hidden"
              title="Sync Platform Directory"
            >
              <RefreshCw size={12} className={isLoading ? "animate-spin text-blue-500" : ""} />
            </button>

            {/* Admin Profile shortcuts */}
            <div className="flex items-center gap-2.5 pl-3 border-l border-gray-200">
              <div className="h-7 w-7 rounded-full bg-gray-100 border border-gray-200 overflow-hidden shrink-0">
                <img
                  src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=80&h=80&fit=crop&q=80"
                  alt="Lema profile miniature"
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <span className="hidden sm:inline text-xs font-bold text-gray-800">Lema</span>
            </div>
          </div>
        </header>

        {/* Scrolling Screen Area container */}
        <section id="module-scroller" className="flex-1 overflow-y-auto bg-gray-50 p-6 md:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              id={`tab-container-${currentTab}`}
              key={currentTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22, ease: "easeInOut" }}
            >
              {renderTabContent()}
            </motion.div>
          </AnimatePresence>
        </section>

      </main>

    </div>
  );
}
