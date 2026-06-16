import React, { useState, useMemo } from "react";
import {
  Sliders,
  Store,
  Video,
  BarChart3,
  MessageSquare,
  Bell,
  Search,
  Filter,
  Check,
  Lock,
  Loader2,
  Info
} from "lucide-react";
import { Shop } from "../types";

interface FeatureFlagsProps {
  shops: Shop[];
  onUpdateFeatureFlag: (shopId: string, feature: string, enabled: boolean) => Promise<void>;
  onTriggerToast: (msg: string) => void;
}

export default function FeatureFlags({ shops, onUpdateFeatureFlag, onTriggerToast }: FeatureFlagsProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [featureFilter, setFeatureFilter] = useState<string>("all");
  const [busyFlags, setBusyFlags] = useState<Record<string, boolean>>({});

  const featureDefinitions = [
    { key: "video", label: "Video Uplink", icon: Video, description: "Upload products video showcases" },
    { key: "analytics", label: "Shop Analytics", icon: BarChart3, description: "Display sales telemetry and trends" },
    { key: "messaging", label: "Owner Messaging", icon: MessageSquare, description: "Two-way customer/admin chat channels" },
    { key: "notifications", label: "Notification Dispatches", icon: Bell, description: "Trigger system-level push bells" }
  ];

  const handleToggleFeature = async (shopId: string, shopName: string, featureKey: string, currentVal: boolean) => {
    const busyKey = `${shopId}-${featureKey}`;
    if (busyFlags[busyKey]) return;

    setBusyFlags(prev => ({ ...prev, [busyKey]: true }));
    try {
      await onUpdateFeatureFlag(shopId, featureKey, !currentVal);
      onTriggerToast(`Successfully ${!currentVal ? "unlocked" : "locked"} "${featureKey}" for "${shopName}".`);
    } catch (err) {
      console.error(err);
      onTriggerToast("Failed to write feature flag update.");
    } finally {
      setBusyFlags(prev => ({ ...prev, [busyKey]: false }));
    }
  };

  const filteredShops = useMemo(() => {
    let result = [...shops];

    if (searchTerm.trim() !== "") {
      const query = searchTerm.toLowerCase();
      result = result.filter(s =>
        s.name.toLowerCase().includes(query) ||
        s.owner_name.toLowerCase().includes(query)
      );
    }

    if (featureFilter !== "all") {
      result = result.filter(s => !!s.feature_flags[featureFilter]);
    }

    return result;
  }, [shops, searchTerm, featureFilter]);

  return (
    <div className="space-y-6 font-sans">
      
      {/* Title section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-gray-900 leading-none">Feature Provisioning Core</h2>
          <p className="text-xs text-gray-500 mt-1">Unlock premium capabilities or restrict account settings per pilot storefront</p>
        </div>

        {/* Searching & Filter selectors */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:flex-none md:w-60">
            <input
              id="feature-search"
              type="text"
              placeholder="Search store owner..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full text-xs rounded-xl border border-gray-200 bg-white py-2.5 pl-9 pr-4 text-gray-955 placeholder-gray-400 focus:outline-hidden focus:border-blue-500 shadow-3xs"
            />
            <Search size={14} className="absolute left-3 top-3 text-gray-400" />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] text-gray-400 font-mono font-bold flex items-center gap-1 uppercase">
              <Filter size={11} />
              <span>ENABLED:</span>
            </span>
            <select
              id="feature-filter-select"
              value={featureFilter}
              onChange={(e) => setFeatureFilter(e.target.value)}
              className="rounded-xl border border-gray-200 bg-white py-1.5 px-3 text-xs text-gray-700 font-bold focus:outline-hidden shadow-3xs"
            >
              <option value="all">All Channels (No filter)</option>
              <option value="video">Has Video enabled</option>
              <option value="analytics">Has Analytics enabled</option>
              <option value="messaging">Has Messaging enabled</option>
              <option value="notifications">Has Notifications enabled</option>
            </select>
          </div>
        </div>
      </div>

      {/* Flag descriptions bento summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {featureDefinitions.map((feat) => {
          const Icon = feat.icon;
          const countEnabled = shops.filter((s) => s.feature_flags[feat.key]).length;
          return (
            <div key={feat.key} className="rounded-2xl border border-gray-200 bg-white p-4.5 space-y-2 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-bold font-mono tracking-wider text-gray-400 uppercase">Rollout Status</span>
                <span className="text-xs font-extrabold text-blue-550 font-mono bg-blue-50/50 border border-blue-100 px-2 py-0.5 rounded-md">
                  {countEnabled} / {shops.length} Active
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex h-7.5 w-7.5 items-center justify-center rounded-lg bg-gray-50 border border-gray-150 text-gray-550 shadow-3xs shrink-0">
                  <Icon size={14} />
                </div>
                <h4 className="text-xs font-extrabold text-gray-900">{feat.label}</h4>
              </div>
              <p className="text-[10px] text-gray-500 font-semibold leading-normal">{feat.description}</p>
            </div>
          );
        })}
      </div>

      {/* Feature matrix grid board */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xs">
        <div className="overflow-x-auto">
          <table id="feature-flags-matrix-table" className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-[10px] font-bold font-mono tracking-wider text-gray-500 uppercase">
                <th className="px-5 py-4 min-w-[200px]">Shop Name</th>
                {featureDefinitions.map((f) => (
                  <th key={f.key} className="px-5 py-4 text-center">
                    <div className="flex flex-col items-center gap-1">
                      <span>{f.label}</span>
                    </div>
                  </th>
                ))}
                <th className="px-5 py-4 text-right">Integrity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-semibold text-xs text-gray-750">
              {filteredShops.map((shop) => (
                <tr id={`feature-row-${shop.id}`} key={shop.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-5 py-4 text-gray-900 font-bold">
                    <div className="flex items-center gap-2">
                      <Store size={13} className="text-blue-500" />
                      <span>{shop.name}</span>
                    </div>
                  </td>

                  {featureDefinitions.map((f) => {
                    const isEnabled = !!shop.feature_flags[f.key];
                    const busyKey = `${shop.id}-${f.key}`;
                    const isBusy = busyFlags[busyKey];

                    return (
                      <td key={f.key} className="px-5 py-4 text-center">
                        <div className="flex justify-center">
                          <button
                            id={`btn-flag-toggle-${shop.id}-${f.key}`}
                            disabled={isBusy}
                            onClick={() => handleToggleFeature(shop.id, shop.name, f.key, isEnabled)}
                            className={`group relative inline-flex h-8 w-22 items-center justify-between rounded-xl px-2.5 text-xs font-bold border transition-all ${
                              isEnabled
                                ? "bg-green-50 border-green-200 text-green-700 hover:bg-green-100 shadow-3xs"
                                : "bg-white border-gray-200 text-gray-400 hover:text-gray-800 hover:border-gray-300 shadow-2xs"
                            }`}
                          >
                            {isBusy ? (
                              <Loader2 size={12} className="animate-spin mx-auto text-blue-500" />
                            ) : (
                              <>
                                <span className="capitalize">{isEnabled ? "enabled" : "locked"}</span>
                                {isEnabled ? (
                                  <Check size={12} className="text-green-500" />
                                ) : (
                                  <Lock size={10} className="text-gray-400" />
                                )}
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    );
                  })}

                  <td className="px-5 py-4 text-right">
                    <span className={`inline-flex items-center gap-1 text-[10px] uppercase font-mono font-bold ${
                      shop.is_active ? "text-green-550" : "text-orange-500"
                    }`}>
                      <span>{shop.is_active ? "Active" : "Sandbox"}</span>
                    </span>
                  </td>
                </tr>
              ))}

              {filteredShops.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-gray-400 text-xs">
                    <Sliders size={20} className="mx-auto text-gray-300 mb-2" />
                    <span>No matching lojas captured in query.</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Explanatory tips bar */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-blue-200 bg-blue-50/20 p-5 text-xs text-blue-800 font-semibold leading-relaxed">
        <Info size={14} className="text-blue-500 shrink-0 mt-0.5" />
        <p>
          <strong>Tip Rollouts:</strong> Updates configured here submit instantly to the operational database in real time. Shop owners looking at their local administrative settings will automatically have their visual tabs and API keys updated. If you toggle a feature off, the shop owner will receive a "Feature Unavailable - Consult Platform Admin Lema" banner inside their dashboard.
        </p>
      </div>

    </div>
  );
}
