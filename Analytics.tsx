import React, { useState, useMemo } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  Cell
} from "recharts";
import {
  TrendingUp,
  Activity,
  Award,
  Globe2,
  ListOrdered
} from "lucide-react";
import { DashboardResponse, Shop } from "../types";

interface AnalyticsProps {
  analyticsData: DashboardResponse;
  shops: Shop[];
}

export default function Analytics({ analyticsData, shops }: AnalyticsProps) {
  const [performanceCriteria, setPerformanceCriteria] = useState<"revenue" | "orders" | "customers">("revenue");

  // Format helper functions
  const formatUSD = (val: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0
    }).format(val);
  };

  const { metrics, revenueTrend, ordersByStatus, trafficSources } = analyticsData;

  // Custom colors for acquisition progress bars style
  const COLORS = {
    Direct: "#3b82f6", // Apple Blue
    Telegram: "#55a6f8", // Sky blue Telegram
    YouTube: "#ef4444", // Red youtube
    TikTok: "#ff3b30", // Rose/Red TikTok
    Instagram: "#ec4899" // Pink
  };

  const getTrafficColor = (name: string) => {
    return (COLORS as any)[name] || "#a855f7";
  };

  // Platform Health aggregations
  const platformHealthStats = useMemo(() => {
    const totalShops = shops.length;
    const avgRevenue = totalShops > 0 ? metrics.totalRevenue / totalShops : 0;
    const avgOrders = totalShops > 0 ? metrics.totalOrders / totalShops : 0;
    return {
      totalShops,
      activeShops: metrics.totalActiveShops,
      inactiveShops: metrics.totalInactiveShops,
      avgRevenue,
      avgOrders
    };
  }, [shops, metrics]);

  // Performance Rankings lists
  const rankedShops = useMemo(() => {
    return [...shops].sort((a, b) => {
      if (performanceCriteria === "revenue") return b.revenue - a.revenue;
      if (performanceCriteria === "orders") return b.orders - a.orders;
      return b.customers - a.customers;
    }).slice(0, 10);
  }, [shops, performanceCriteria]);

  return (
    <div className="space-y-6 font-sans text-gray-800">
      
      {/* Title */}
      <div>
        <h2 className="text-xl font-extrabold tracking-tight text-gray-900 leading-none mr-2">Global Platform Analytics</h2>
        <p className="text-xs text-gray-500 mt-1">Consolidated financial, transaction volume, audit trails, and traffic analytics across Esmarc</p>
      </div>

      {/* Stats Counter Cards row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
          <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400 font-mono">Gross Sales (All Time)</span>
          <h3 className="text-2xl font-extrabold text-gray-900 font-sans mt-1">
            {formatUSD(metrics.totalRevenue)}
          </h3>
          <p className="text-[10px] text-gray-550 mt-1 font-semibold">Average per store: {formatUSD(platformHealthStats.avgRevenue)}</p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
          <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400 font-mono">Gross Volume (This Month)</span>
          <h3 className="text-2xl font-extrabold text-blue-600 font-sans mt-1">
            {formatUSD(metrics.revenueThisMonth)}
          </h3>
          <p className="text-[10px] text-gray-555 mt-1 font-semibold">Estimated 28% of absolute volume</p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
          <span className="text-[10px] uppercase font-bold tracking-wider text-gray-450 font-mono">Successful conversions</span>
          <h3 className="text-2xl font-extrabold text-gray-900 font-sans mt-1">
            {metrics.totalOrders.toLocaleString()}
          </h3>
          <p className="text-[10px] text-gray-550 mt-1 font-semibold">Average per store: {Math.round(platformHealthStats.avgOrders)} orders</p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
          <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400 font-mono">Active customer entries</span>
          <h3 className="text-2xl font-extrabold text-gray-900 font-sans mt-1">
            {metrics.totalCustomers.toLocaleString()}
          </h3>
          <p className="text-[10px] text-gray-550 mt-1 font-semibold font-mono uppercase">Verified sessions</p>
        </div>
      </div>

      {/* Main Charts area */}
      <div className="grid gap-6 lg:grid-cols-3">
        
        {/* Revenue Line Chart */}
        <div className="lg:col-span-2 rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-6">
            <div className="flex items-center gap-2">
              <TrendingUp size={15} className="text-blue-500" />
              <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider font-mono">Gross Revenue Timeline</h3>
            </div>
            <span className="text-[10px] font-mono font-bold text-gray-400">DAILY GRAPH (LAST 7 DAYS)</span>
          </div>

          <div className="h-68">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#ffffff", borderColor: "#e2e8f0", borderRadius: "12px", boxShadow: "0 4px 12px 0 rgba(0, 0, 0, 0.05)" }}
                  labelStyle={{ fontSize: "11px", fontWeight: "bold", color: "#64748b" }}
                  itemStyle={{ fontSize: "12px", color: "#1e293b", fontWeight: "600" }}
                  formatter={(value: any) => [formatUSD(value), "Sales Volume"]}
                />
                <Area type="monotone" dataKey="amount" stroke="#007aff" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Traffic channels source breakout */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 pb-4 border-b border-gray-100 mb-4">
              <Globe2 size={15} className="text-blue-500" />
              <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider font-mono">Global Acquisition Sources</h3>
            </div>

            <div className="space-y-4 pt-2">
              {trafficSources.map((source) => {
                const color = getTrafficColor(source.name);
                return (
                  <div id={`traffic-channel-${source.name}`} key={source.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-gray-700">{source.name} Channel</span>
                      <span className="font-mono text-gray-450">{source.percentage}% ({source.value.toLocaleString()} clicks)</span>
                    </div>
                    {/* Custom progress bar tracker */}
                    <div className="h-2 w-full bg-gray-100 overflow-hidden rounded-full border border-gray-200">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${source.percentage}%`, backgroundColor: color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-gray-150 mt-4 text-[9px] text-gray-400 font-mono font-bold text-center uppercase tracking-widest">
            Customer Clicks Detected Sessions
          </div>
        </div>

      </div>

      {/* Two Column: Order distribution & Shop Performance Ranking */}
      <div className="grid gap-6 md:grid-cols-2">
        
        {/* Order Status bar chart */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 pb-4 border-b border-gray-100 mb-4">
            <ListOrdered size={15} className="text-blue-500" />
            <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider font-mono">Conversion Breakouts by Status</h3>
          </div>

          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ordersByStatus} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="status" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#ffffff", borderColor: "#e2e8f0", borderRadius: "12px", boxShadow: "0 4px 12px 0 rgba(0, 0, 0, 0.05)" }}
                  itemStyle={{ fontSize: "11px", color: "#1e293b", fontWeight: "600" }}
                />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]}>
                  {ordersByStatus.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 2 ? "#34c759" : "#007aff"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top rankings details list */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <div className="flex items-center gap-2">
                <Award size={15} className="text-blue-500" />
                <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider font-mono">Top Elite 10 Leaderboard</h3>
              </div>
              
              <div className="flex bg-gray-50 p-1 rounded-xl border border-gray-150 shadow-3xs">
                {(["revenue", "orders", "customers"] as const).map((crit) => (
                  <button
                    id={`btn-crit-${crit}`}
                    key={crit}
                    onClick={() => setPerformanceCriteria(crit)}
                    className={`px-2 py-0.5 rounded-lg text-[9px] font-mono uppercase font-bold transition ${
                      performanceCriteria === crit ? "bg-blue-500 text-white shadow-2xs" : "text-gray-450 hover:text-black"
                    }`}
                  >
                    {crit}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 max-h-[220px] overflow-y-auto">
              {rankedShops.map((shop, idx) => (
                <div id={`rank-item-${shop.id}`} key={shop.id} className="flex items-center justify-between text-xs py-2 border-b border-gray-100 last:border-0 hover:bg-gray-50/50 px-1.5 rounded-xl transition-all">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-gray-400 w-5 font-bold">{idx + 1}.</span>
                    <span className="text-gray-800 font-extrabold">{shop.name}</span>
                  </div>
                  <span className="font-mono text-gray-950 font-bold">
                    {performanceCriteria === "revenue" 
                      ? formatUSD(shop.revenue) 
                      : performanceCriteria === "orders" 
                      ? `${shop.orders.toLocaleString()} orders` 
                      : `${shop.customers.toLocaleString()} customers`}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-gray-150 text-[9px] text-gray-400 font-mono font-bold flex justify-between uppercase mt-4 tracking-widest">
            <span>Aggregated Dynamic Metrics</span>
            <span>Real-time Sync</span>
          </div>
        </div>

      </div>

      {/* Platform Health audit parameters */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 space-y-4 shadow-xs">
        <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
          <Activity size={15} className="text-blue-500" />
          <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider font-mono">Platform Integrity Monitoring</h3>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs font-semibold text-gray-600">
          <div className="rounded-xl bg-gray-50 p-4 border border-gray-200 shadow-3xs">
            <span className="text-gray-400 font-mono text-[9px] uppercase font-bold">Online Active Shops</span>
            <span className="block text-base font-extrabold text-green-700 mt-1 font-sans">
              {platformHealthStats.activeShops} Shops
            </span>
          </div>
          <div className="rounded-xl bg-gray-50 p-4 border border-gray-200 shadow-3xs">
            <span className="text-gray-400 font-mono text-[9px] uppercase font-bold">Off/Beta Sandboxes</span>
            <span className="block text-base font-extrabold text-gray-500 mt-1 font-sans">
              {platformHealthStats.inactiveShops} Beta
            </span>
          </div>
          <div className="rounded-xl bg-gray-50 p-4 border border-gray-200 shadow-3xs">
            <span className="text-gray-400 font-mono text-[9px] uppercase font-bold">Average Sales Volume per Store</span>
            <span className="block text-base font-extrabold text-gray-900 mt-1 font-sans">
              {formatUSD(platformHealthStats.avgRevenue)}
            </span>
          </div>
          <div className="rounded-xl bg-gray-50 p-4 border border-gray-250 shadow-3xs">
            <span className="text-gray-400 font-mono text-[9px] uppercase font-bold">Conversion Velocity Score</span>
            <span className="block text-base font-extrabold text-blue-600 mt-1 font-sans">
              A+ Stable (99%)
            </span>
          </div>
        </div>
      </div>

    </div>
  );
}
