import React from "react";
import {
  TrendingUp,
  Store,
  DollarSign,
  ShoppingCart,
  Users,
  Video,
  ChevronRight,
  ArrowUpRight,
  ShieldAlert
} from "lucide-react";
import { GlobalMetrics, Shop } from "../types";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from "recharts";

interface OverviewProps {
  metrics: GlobalMetrics;
  topShops: Shop[];
  onViewShop: (shopId: string) => void;
  pendingVideoCount: number;
  navigateTab: (tabId: string) => void;
}

export default function Overview({
  metrics,
  topShops,
  onViewShop,
  pendingVideoCount,
  navigateTab
}: OverviewProps) {
  // Format currency helpers
  const formatUSD = (val: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0
    }).format(val);
  };

  const statCards = [
    {
      id: "total-revenue",
      title: "Total Revenue",
      value: formatUSD(metrics.totalRevenue),
      subtext: `${formatUSD(metrics.revenueThisMonth)} this month`,
      icon: DollarSign,
      textColor: "text-blue-600",
      pillBg: "bg-blue-50",
      actions: null
    },
    {
      id: "active-shops",
      title: "Active Shops",
      value: `${metrics.totalActiveShops}`,
      subtext: `${metrics.totalInactiveShops} draft/offline`,
      icon: Store,
      textColor: "text-teal-600",
      pillBg: "bg-teal-50",
      actions: { label: "Manage Shops", tab: "shops" }
    },
    {
      id: "total-orders",
      title: "Total Orders",
      value: `${metrics.totalOrders.toLocaleString()}`,
      subtext: "Delivered & co-signed",
      icon: ShoppingCart,
      textColor: "text-green-600",
      pillBg: "bg-green-50",
      actions: { label: "View Trends", tab: "analytics" }
    },
    {
      id: "total-customers",
      title: "Total Customers",
      value: `${metrics.totalCustomers.toLocaleString()}`,
      subtext: "Platform paying visitors",
      icon: Users,
      textColor: "text-purple-600",
      pillBg: "bg-purple-50",
      actions: { label: "Analytics Board", tab: "analytics" }
    },
    {
      id: "pending-approvals",
      title: "Pending Videos",
      value: `${metrics.pendingVideosCount}`,
      subtext: "Require admin review",
      icon: Video,
      textColor: metrics.pendingVideosCount > 0 ? "text-red-650 animate-pulse font-extrabold" : "text-gray-500",
      pillBg: metrics.pendingVideosCount > 0 ? "bg-red-50 border border-red-100" : "bg-gray-100",
      actions: { label: "Approve Center", tab: "videos" }
    },
    {
      id: "pending-verifications",
      title: "Pending Verifications",
      value: `${metrics.pendingShopVerifications}`,
      subtext: "Required compliance SLA",
      icon: ShieldAlert,
      textColor: metrics.pendingShopVerifications > 0 ? "text-orange-600 animate-pulse font-extrabold" : "text-gray-500",
      pillBg: metrics.pendingShopVerifications > 0 ? "bg-orange-55 border border-orange-100" : "bg-gray-100",
      actions: { label: "Verify Center", tab: "verification" }
    }
  ];

  return (
    <div className="space-y-8 font-sans">
      {/* Top Welcome Title Grid */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 md:p-8 shadow-xs">
        <div className="md:flex md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 md:text-3xl">
              Welcome back, Lema
            </h2>
            <p className="mt-2 text-sm text-gray-550 max-w-2xl leading-relaxed">
              Esmarc platform administration console. Monitor tenant health parameters, authorize compliance, issue merchant agreements, and toggle functional launch metrics globally.
            </p>
          </div>
          <div className="mt-4 md:mt-0 flex gap-3 text-xs bg-gray-50 p-3.5 rounded-xl border border-gray-200/80 self-start md:self-auto font-mono">
            <div>
              <span className="text-gray-400 block font-bold uppercase text-[10px]">AUTH ROLE</span>
              <span className="text-blue-600 font-bold block mt-0.5">SUPER ADMIN</span>
            </div>
            <div className="border-l border-gray-200 pl-3">
              <span className="text-gray-400 block font-bold uppercase text-[10px]">STABLE BUILD</span>
              <span className="text-gray-700 font-bold block mt-0.5">v2.1 iOS Desktop</span>
            </div>
          </div>
        </div>

        {/* Highlight Banner if pending videos are present */}
        {pendingVideoCount > 0 && (
          <div className="mt-6 flex items-center justify-between rounded-xl border border-red-200 bg-red-50/50 px-4 py-3.5 text-xs text-red-700">
            <div className="flex items-center gap-2.5">
              <div className="h-2 w-2 rounded-full bg-red-500 animate-ping" />
              <span>There are <strong>{pendingVideoCount} platform videos</strong> awaiting critical developer moderation in the queue.</span>
            </div>
            <button
              id="cta-review-videos-btn"
              onClick={() => navigateTab("videos")}
              className="group flex items-center gap-1 font-bold text-red-650 hover:text-red-800 transition-colors"
            >
              <span>Review Queue</span>
              <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        )}
      </div>

      {/* Global Metrics Grid */}
      <div>
        <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4 font-mono">Platform Telemetry Metrics</h3>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                id={`stat-${card.id}`}
                key={card.id}
                className="group relative rounded-2xl border border-gray-200 bg-white p-5 shadow-xs transition-all duration-300 hover:border-gray-350 hover:shadow-xs hover:translate-y-[-1px]"
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-bold text-gray-400 tracking-wider uppercase font-mono">{card.title}</p>
                    <h4 className="text-2xl font-extrabold text-gray-900 tracking-tight">{card.value}</h4>
                    <p className="text-[11px] text-gray-500">{card.subtext}</p>
                  </div>
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl shrink-0 ${card.pillBg}`}>
                    <Icon size={18} className={card.textColor} />
                  </div>
                </div>

                {card.actions && (
                  <div className="mt-4 pt-3.5 border-t border-gray-100 flex justify-end">
                    <button
                      id={`stat-action-${card.id}`}
                      onClick={() => navigateTab(card.actions!.tab)}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-500 hover:text-blue-600 transition-colors"
                    >
                      <span>{card.actions.label}</span>
                      <ArrowUpRight size={12} />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Two Columns Grid */}
      <div className="grid gap-6 lg:grid-cols-4">
        {/* Top Performing Shops */}
        <div className="lg:col-span-2 rounded-2xl border border-gray-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
            <div>
              <h3 className="text-sm font-bold text-gray-900 font-mono uppercase tracking-wider">Top Merchant Stores</h3>
              <p className="text-xs text-gray-400 mt-1">SLA compliant shops sorted by total revenue split</p>
            </div>
            <button
              id="view-all-shops-btn"
              onClick={() => navigateTab("shops")}
              className="text-xs text-blue-500 hover:text-blue-600 font-bold"
            >
              All Directory
            </button>
          </div>

          <div className="space-y-3.5">
            {topShops.map((shop, idx) => (
              <div
                id={`top-shop-card-${shop.id}`}
                key={shop.id}
                onClick={() => onViewShop(shop.id)}
                className="group flex flex-col sm:flex-row sm:items-center justify-between rounded-xl border border-gray-100 bg-gray-50/50 hover:bg-gray-50 p-4 gap-3 cursor-pointer transition-all duration-200"
              >
                <div className="flex items-center gap-3.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-white text-[10px] font-bold text-gray-500 border border-gray-200 group-hover:bg-blue-500 group-hover:text-white group-hover:border-transparent transition-colors shadow-2xs">
                    {idx + 1}
                  </span>
                  <div className="h-10 w-10 overflow-hidden rounded-lg bg-white border border-gray-200 p-0.5 shadow-2xs shrink-0">
                    <img
                      src={shop.logo_url}
                      alt={shop.name}
                      className="h-full w-full rounded-md object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-900 group-hover:text-blue-500 transition-colors">
                      {shop.name}
                    </h4>
                    <span className="inline-block text-[9px] font-bold text-gray-500 uppercase font-mono bg-white px-2 py-0.5 rounded-md border border-gray-200 mt-1">
                      {shop.category}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-6 border-t sm:border-t-0 border-gray-100 pt-2.5 sm:pt-0">
                  <div className="sm:text-right font-mono text-xs">
                    <p className="text-[9px] tracking-wider text-gray-400 uppercase font-bold">Revenue</p>
                    <p className="font-extrabold text-blue-600 mt-0.5">{formatUSD(shop.revenue)}</p>
                  </div>
                  <div className="sm:text-right font-mono text-xs">
                    <p className="text-[9px] tracking-wider text-gray-400 uppercase font-bold">Orders</p>
                    <p className="font-bold text-gray-800 mt-0.5">{shop.orders}</p>
                  </div>
                  <div className="sm:text-right font-mono text-xs">
                    <p className="text-[9px] tracking-wider text-gray-400 uppercase font-bold">Buyers</p>
                    <p className="font-bold text-gray-600 mt-0.5">{shop.customers}</p>
                  </div>
                  <ChevronRight size={14} className="hidden sm:block text-gray-400 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Traffic Acquisition Distribution Recharts Widget */}
        <div id="traffic-sources-widget" className="lg:col-span-1 rounded-2xl border border-gray-200 bg-white p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-gray-900 font-mono uppercase tracking-wider">Traffic Channels</h3>
            <p className="text-xs text-gray-400 mt-1">Platform-wide customer acquisition stats</p>
          </div>

          <div className="h-44 w-full my-4 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[
                    { name: "Search Engines", value: 45, color: "#007AFF" }, // Apple Blue
                    { name: "Direct Link", value: 25, color: "#34C759" }, // Apple Green
                    { name: "Social Media", value: 20, color: "#FF9500" }, // Apple Orange
                    { name: "Emails/Others", value: 10, color: "#AF52DE" } // Apple Purple
                  ]}
                  cx="50%"
                  cy="50%"
                  innerRadius={36}
                  outerRadius={50}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {[
                    { name: "Search Engines", value: 45, color: "#007AFF" },
                    { name: "Direct Link", value: 25, color: "#34C759" },
                    { name: "Social Media", value: 20, color: "#FF9500" },
                    { name: "Emails/Others", value: 10, color: "#AF52DE" }
                  ].map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    borderRadius: "12px",
                    border: "1px solid #E5E5EA",
                    fontSize: "10px",
                    fontFamily: "monospace"
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1 shrink-0 bg-gray-50 p-2.5 rounded-xl border border-gray-150 shadow-3xs">
            {[
              { label: "Organic Search", pct: "45%", color: "bg-blue-500" },
              { label: "Direct Access", pct: "25%", color: "bg-green-500" },
              { label: "Social Media", pct: "20%", color: "bg-orange-500" },
              { label: "Referrals & Ads", pct: "10%", color: "bg-purple-500" }
            ].map((src, i) => (
              <div key={i} className="flex items-center justify-between text-[11px] font-semibold text-gray-700">
                <div className="flex items-center gap-1.5">
                  <span className={`h-2.5 w-2.5 rounded-full ${src.color}`} />
                  <span className="text-gray-900">{src.label}</span>
                </div>
                <span className="font-mono text-gray-500 font-bold">{src.pct}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Feature Lock Summary */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xs flex flex-col justify-between">
          <div className="space-y-5">
            <div className="pb-4 border-b border-gray-100">
              <h3 className="text-sm font-bold text-gray-900 font-mono uppercase tracking-wider">Rollout Launchpad</h3>
              <p className="text-xs text-gray-400 mt-1">Instant administrative feature toggles</p>
            </div>

            <div className="space-y-4">
              <div className="rounded-xl bg-gray-50 p-4 border border-gray-150">
                <span className="text-[9px] font-bold font-mono text-blue-600 uppercase tracking-widest">Gradual Launch</span>
                <p className="text-xs text-gray-900 font-bold mt-1">Configure Feature Flags</p>
                <p className="text-[11px] text-gray-500 mt-1 leading-normal">
                  Control specific merchant permissions for Video features, direct customer messaging, and custom shop analysis blocks.
                </p>
                <button
                  id="cta-features-btn"
                  onClick={() => navigateTab("features")}
                  className="mt-3.5 w-full text-center bg-blue-500 hover:bg-blue-600 text-xs text-white font-bold py-2 rounded-xl transition shadow-xs"
                >
                  Edit Feature Matrix
                </button>
              </div>

              <div className="rounded-xl bg-gray-50 p-4 border border-gray-150">
                <span className="text-[9px] font-bold font-mono text-green-600 uppercase tracking-widest">Global Broadcasts</span>
                <p className="text-xs text-gray-900 font-bold mt-1">Developer Bulletins</p>
                <p className="text-[11px] text-gray-500 mt-1 leading-normal">
                  Dispatch priority notice bulletins directly to active merchant dashboards regarding platform SLA compliance or system updates.
                </p>
                <button
                  id="cta-notifications-btn"
                  onClick={() => navigateTab("notifications")}
                  className="mt-3.5 w-full text-center bg-white hover:bg-gray-100 text-xs text-gray-800 font-bold py-2 rounded-xl border border-gray-200 transition shadow-2xs animate-pulse"
                >
                  Write Bulk Broadcaster
                </button>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4 mt-6 flex items-center justify-between text-[11px] text-gray-400 font-mono font-bold uppercase">
            <span>Uptime Metrics: 99.98%</span>
            <span className="text-green-500">System Good</span>
          </div>
        </div>
      </div>
    </div>
  );
}
