import React, { useState } from "react";
import {
  Settings as SettingsIcon,
  ShieldAlert,
  Server,
  ToggleLeft,
  ToggleRight,
  Save,
  RefreshCw,
  Sliders
} from "lucide-react";
import { BackendMode } from "../types";

interface SettingsProps {
  platformName: string;
  setPlatformName: (name: string) => void;
  supportEmail: string;
  setSupportEmail: (email: string) => void;
  backendMode: BackendMode;
  setBackendMode: (mode: BackendMode) => void;
  apiBaseUrl: string;
  setApiBaseUrl: (url: string) => void;
  onTriggerToast: (msg: string) => void;
}

export default function Settings({
  platformName,
  setPlatformName,
  supportEmail,
  setSupportEmail,
  backendMode,
  setBackendMode,
  apiBaseUrl,
  setApiBaseUrl,
  onTriggerToast
}: SettingsProps) {
  // Local state for modifications prior to saving
  const [localName, setLocalName] = useState(platformName);
  const [localEmail, setLocalEmail] = useState(supportEmail);
  const [localUrl, setLocalUrl] = useState(apiBaseUrl);
  
  // Beta rollouts toggles
  const [betaAiSummary, setBetaAiSummary] = useState(true);
  const [betaStripeCheckout, setBetaStripeCheckout] = useState(false);
  const [betaAuditingLogs, setBetaAuditingLogs] = useState(true);

  // Connection testing state
  const [testingConnection, setTestingConnection] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<string | null>(null);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setPlatformName(localName);
    setSupportEmail(localEmail);
    setApiBaseUrl(localUrl);

    // Save success toast trigger
    onTriggerToast("Platform configurations parsed and saved successfully.");
  };

  const handleTestConnection = async () => {
    setTestingConnection(true);
    setConnectionStatus("Initiating ping to Render API stack...");
    
    try {
      const testStart = Date.now();
      const response = await fetch(`${localUrl}/api/videos?status=pending`, {
        headers: { "X-Backend-Mode": "live" }
      });
      
      const duration = Date.now() - testStart;
      if (response.status === 200 || response.ok) {
        setConnectionStatus(`✅ Core Connected! Ping resolved: ${duration}ms. Data tables synced successfully.`);
      } else {
        setConnectionStatus(`⚠️ Server responded with code ${response.status}. Backend exists but may require database migrations.`);
      }
    } catch (err: any) {
      console.error(err);
      setConnectionStatus("❌ Link unreachable. Reverting to sandbox mode temporarily is suggested due to network/CORS rules.");
    } finally {
      setTestingConnection(false);
    }
  };

  return (
    <div className="space-y-6 font-sans text-gray-800">
      
      {/* Title */}
      <div>
        <h2 className="text-xl font-extrabold tracking-tight text-gray-900 leading-none mr-2">Platform Configurations</h2>
        <p className="text-xs text-gray-500 mt-1">Control core server endpoints, beta feature flags rollouts, and administrative profile settings</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        
        {/* Left Column Settings Form */}
        <div className="lg:col-span-2 rounded-2xl border border-gray-200 bg-white p-5 space-y-6 shadow-xs">
          <form onSubmit={handleSaveSettings} className="space-y-6">
            
            {/* Core General settings */}
            <div className="space-y-4 text-xs font-bold text-gray-700">
              <div className="pb-2 border-b border-gray-100 flex items-center gap-2">
                <SettingsIcon size={15} className="text-blue-500" />
                <h3 className="text-xs font-extrabold text-gray-950 uppercase tracking-wider font-mono">Platform Identity</h3>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-gray-400 font-bold mb-1 col-span-2">
                    System Brand Title
                  </label>
                  <input
                    id="set-brand-title"
                    type="text"
                    required
                    value={localName}
                    onChange={(e) => setLocalName(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-white py-2.5 px-3.5 text-gray-950 focus:outline-hidden focus:border-blue-500 font-bold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-gray-400 font-bold mb-1 col-span-2">
                    Administrative Support Email Address
                  </label>
                  <input
                    id="set-support-email"
                    type="email"
                    required
                    value={localEmail}
                    onChange={(e) => setLocalEmail(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-white py-2.5 px-3.5 text-gray-950 focus:outline-hidden focus:border-blue-500 font-bold"
                  />
                </div>
              </div>
            </div>

            {/* Backend connection parameters */}
            <div className="space-y-4 pt-2 text-xs font-bold text-gray-705">
              <div className="pb-2 border-b border-gray-100 flex items-center gap-2">
                <Server size={15} className="text-blue-500" />
                <h3 className="text-xs font-extrabold text-gray-950 uppercase tracking-wider font-mono">Backend Connection Matrix</h3>
              </div>

              {/* Selector connectivity switch */}
              <div className="space-y-2">
                <label className="block text-[10px] font-mono uppercase tracking-wider text-gray-450 font-bold mb-1">
                  Active Connection Framework
                </label>
                <div className="grid grid-cols-2 gap-3.5">
                  <button
                    id="btn-mode-demo"
                    type="button"
                    onClick={() => setBackendMode("demo")}
                    className={`flex flex-col items-start p-3.5 rounded-2xl border text-left transition-all ${
                      backendMode === "demo"
                        ? "bg-purple-50/50 border-purple-250 text-purple-900 shadow-3xs"
                        : "bg-gray-50/40 border-gray-200 text-gray-500"
                    }`}
                  >
                    <span className={`font-extrabold text-xs mb-1 ${backendMode === "demo" ? "text-purple-700" : "text-gray-600"}`}>
                      🟣 Simulated Sandbox Mode
                    </span>
                    <span className="text-[10px] text-gray-450 mt-1 leading-relaxed font-semibold">
                      Fast, isolated in-memory model database with high-fidelity mock datasets. Highly responsive for administration controls review.
                    </span>
                  </button>

                  <button
                    id="btn-mode-live"
                    type="button"
                    onClick={() => {
                      setBackendMode("live");
                      onTriggerToast("Live production connection mode initialized.");
                    }}
                    className={`flex flex-col items-start p-3.5 rounded-2xl border text-left transition-all ${
                      backendMode === "live"
                        ? "bg-green-50/50 border-green-250 text-green-900 shadow-3xs"
                        : "bg-gray-50/40 border-gray-200 text-gray-500"
                    }`}
                  >
                    <span className={`font-extrabold text-xs mb-1 ${backendMode === "live" ? "text-green-700" : "text-gray-600"}`}>
                      🟢 Live API Production Server
                    </span>
                    <span className="text-[10px] text-gray-450 mt-1 leading-relaxed font-semibold">
                      Synchronizes real actions to our actual database using active bearer tokens with automatic CORS request routing.
                    </span>
                  </button>
                </div>
              </div>

              {/* Server URL setting */}
              <div className="space-y-1.5 pt-2">
                <label className="block text-[10px] font-mono uppercase tracking-wider text-gray-400 font-bold">
                  API Production Base URL
                </label>
                <div className="flex gap-2">
                  <input
                    id="set-api-url"
                    type="text"
                    required
                    value={localUrl}
                    onChange={(e) => setLocalUrl(e.target.value)}
                    className="flex-1 rounded-xl border border-gray-200 bg-white py-2.5 px-3.5 text-gray-900 font-mono focus:outline-hidden focus:border-blue-500 font-semibold"
                  />
                  
                  <button
                    id="btn-test-api-link"
                    type="button"
                    disabled={testingConnection}
                    onClick={handleTestConnection}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-gray-50 border border-gray-205 hover:bg-gray-100 px-4 text-xs text-gray-700 font-bold transition shrink-0"
                  >
                    <RefreshCw size={12} className={testingConnection ? "animate-spin" : ""} />
                    <span>Ping Connectivity</span>
                  </button>
                </div>

                {connectionStatus && (
                  <div className="mt-2.5 rounded-xl bg-blue-50/80 border border-blue-200 p-3.5 font-mono text-[10px] font-bold leading-relaxed text-blue-700">
                    {connectionStatus}
                  </div>
                )}
              </div>
            </div>

            {/* Update submit */}
            <div className="pt-2 border-t border-gray-100 flex justify-end">
              <button
                id="btn-save-settings"
                type="submit"
                className="inline-flex h-9.5 items-center gap-2 rounded-xl bg-blue-500 hover:bg-blue-600 px-5 text-xs text-white font-bold transition border-none shadow-xs"
              >
                <Save size={12} />
                <span>Save Configurations</span>
              </button>
            </div>

          </form>
        </div>

        {/* Right Column: Global beta rollout settings */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs flex flex-col justify-between">
          <div className="space-y-6">
            
            <div className="pb-2 border-b border-gray-100 flex items-center gap-2">
              <Sliders size={15} className="text-blue-500" />
              <h3 className="text-xs font-extrabold text-gray-950 uppercase tracking-wider font-mono">Future Beta Rollouts</h3>
            </div>

            <div className="space-y-4 text-xs font-bold text-gray-700">
              
              {/* Beta 1 */}
              <div className="flex items-start justify-between rounded-xl bg-gray-50 p-3 border border-gray-200">
                <div className="max-w-[70%] space-y-1 font-semibold text-gray-600">
                  <h4 className="text-xs font-extrabold text-gray-900 leading-none">AI Video Transcripts</h4>
                  <p className="text-[10px] text-gray-500 leading-normal">Speech recognition and keyword insights processed inside audits.</p>
                </div>
                <button
                  id="toggle-beta-ai-transcript"
                  onClick={() => setBetaAiSummary(!betaAiSummary)}
                  className={`focus:outline-hidden transition-colors ${betaAiSummary ? "text-blue-500" : "text-gray-300"}`}
                >
                  {betaAiSummary ? <ToggleRight size={32} /> : <ToggleLeft size={32} />}
                </button>
              </div>

              {/* Beta 2 */}
              <div className="flex items-start justify-between rounded-xl bg-gray-50 p-3 border border-gray-200">
                <div className="max-w-[70%] space-y-1 font-semibold text-gray-600">
                  <h4 className="text-xs font-extrabold text-gray-900 leading-none">Multi-Currency Escrows</h4>
                  <p className="text-[10px] text-gray-500 leading-normal">Cross-border multi-currency routing for storefront sellers.</p>
                </div>
                <button
                  id="toggle-beta-stripe"
                  onClick={() => setBetaStripeCheckout(!betaStripeCheckout)}
                  className={`focus:outline-hidden transition-colors ${betaStripeCheckout ? "text-blue-500" : "text-gray-300"}`}
                >
                  {betaStripeCheckout ? <ToggleRight size={32} /> : <ToggleLeft size={32} />}
                </button>
              </div>

              {/* Beta 3 */}
              <div className="flex items-start justify-between rounded-xl bg-gray-50 p-3 border border-gray-200">
                <div className="max-w-[70%] space-y-1 font-semibold text-gray-600">
                  <h4 className="text-xs font-extrabold text-gray-900 leading-none">Security Decent Trail</h4>
                  <p className="text-[10px] text-gray-500 leading-normal">Logs every system parameter alter action to unalterable tracking logs.</p>
                </div>
                <button
                  id="toggle-beta-audit-logs"
                  onClick={() => setBetaAuditingLogs(!betaAuditingLogs)}
                  className={`focus:outline-hidden transition-colors ${betaAuditingLogs ? "text-blue-500" : "text-gray-300"}`}
                >
                  {betaAuditingLogs ? <ToggleRight size={32} /> : <ToggleLeft size={32} />}
                </button>
              </div>

            </div>

          </div>

          <div className="rounded-xl bg-blue-50/40 p-4 border border-blue-150 text-gray-600 text-xs flex gap-2.5 mt-6 items-start font-semibold leading-relaxed">
            <ShieldAlert size={16} className="text-blue-500 shrink-0 mt-0.5" />
            <p>
              These live settings affect experimental platform branches. Modifying features updates mock toggles but will not disrupt core production connections.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
