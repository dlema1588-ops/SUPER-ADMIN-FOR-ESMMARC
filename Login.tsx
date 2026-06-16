import React, { useState } from "react";
import {
  Lock,
  Mail,
  ShieldCheck,
  AlertOctagon,
  Eye,
  EyeOff
} from "lucide-react";
import { BackendMode } from "../types";

interface LoginProps {
  onLoginSuccess: (token: string, user: any) => void;
  apiBaseUrl: string;
  backendMode: BackendMode;
}

export default function Login({ onLoginSuccess, apiBaseUrl, backendMode }: LoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || loading) return;

    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Backend-Mode": backendMode
        },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.message || "Authentication rejected.");
      }

      if (data.role !== "superadmin") {
        throw new Error("Access Denied: Administrative roles required.");
      }

      onLoginSuccess(data.token, data.user);

    } catch (err: any) {
      console.error("Login trigger failed:", err.message);
      setErrorMsg(err.message || "Failed to make contact with authentication gateway.");
    } finally {
      setLoading(false);
    }
  };

  const handleAutoFill = () => {
    setEmail("admin@esmarc.com");
    setPassword("admin123");
    setErrorMsg("");
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gray-50 p-4 text-gray-850">
      
      {/* Main Apple style sleek card box */}
      <div className="w-full max-w-sm rounded-3xl border border-gray-200 bg-white p-6 sm:p-8 space-y-6 shadow-xl">
        
        {/* Headings */}
        <div className="text-center space-y-3.5">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-500 font-extrabold text-white shadow-md">
            E
          </div>
          <div className="space-y-1">
            <h1 className="text-lg font-extrabold text-gray-900 tracking-tight">Esmarc Platform</h1>
            <p className="text-[10px] uppercase font-mono tracking-wider text-blue-500 font-bold">
              Super Admin Core Login
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="flex items-start gap-2.5 rounded-xl bg-red-50 border border-red-200 p-3.5 text-xs text-red-600 font-semibold">
            <AlertOctagon size={15} className="shrink-0 text-red-500 mt-0.5" />
            <p className="leading-snug">{errorMsg}</p>
          </div>
        )}

        {/* Input Fields Form */}
        <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs font-semibold">
          
          {/* Email Block */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold font-mono uppercase tracking-wider text-gray-400">
              Administrative Email
            </label>
            <div className="relative">
              <input
                id="login-email"
                type="text"
                required
                placeholder="lema@esmarc.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-4 text-gray-900 placeholder-gray-400 focus:outline-hidden focus:border-blue-500 transition-colors shadow-2xs text-xs font-bold"
                disabled={loading}
              />
              <Mail size={13} className="absolute left-3 top-3 text-gray-450" />
            </div>
          </div>

          {/* Password Block */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold font-mono uppercase tracking-wider text-gray-400">
              Administrative Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-10 text-gray-900 placeholder-gray-400 focus:outline-hidden focus:border-blue-500 transition-colors shadow-2xs text-xs font-bold"
                disabled={loading}
              />
              <Lock size={13} className="absolute left-3 top-3 text-gray-450" />
              
              <button
                id="toggle-pass-visible-btn"
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-gray-400 hover:text-gray-900"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>

          {/* Submit Action Button */}
          <button
            id="login-submit-btn"
            type="submit"
            disabled={loading}
            className="w-full h-10 inline-flex items-center justify-center rounded-xl bg-blue-500 hover:bg-blue-600 text-xs font-bold text-white shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {loading ? "Authenticating Admin..." : "Authenticate Access"}
          </button>

        </form>

        {/* Demo Fast Triggers */}
        <div className="pt-4 border-t border-gray-150 flex flex-col space-y-3">
          <button
            id="btn-auto-fill-credentials"
            onClick={handleAutoFill}
            className="w-full text-center py-2 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-100 text-xs font-bold text-blue-550 transition shadow-3xs"
          >
            🔑 Auto Fill Lema Admin Preset
          </button>

          <div className="flex justify-center items-center gap-1.5 text-[10px] font-bold font-mono text-gray-500">
            <ShieldCheck size={12} className="text-green-500" />
            <span>MODE: {backendMode === "live" ? "Live Render API Network" : "Local Sandbox Sync"}</span>
          </div>
        </div>

      </div>

    </div>
  );
}
