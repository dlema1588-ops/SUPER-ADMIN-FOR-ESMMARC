import React, { useState } from "react";
import {
  Megaphone,
  Clock,
  CheckCircle2,
  History,
  Send,
  Users,
  Store,
  FileText
} from "lucide-react";
import { Notification, Shop } from "../types";

interface NotificationsProps {
  notifications: Notification[];
  shops: Shop[];
  onSendNotification: (recipientId: string, title: string, body: string) => Promise<void>;
  onTriggerToast: (msg: string) => void;
}

export default function Notifications({
  notifications,
  shops,
  onSendNotification,
  onTriggerToast
}: NotificationsProps) {
  // Direct State controls
  const [targetId, setTargetId] = useState("all");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim() || isSending) return;

    setIsSending(true);
    try {
      await onSendNotification(targetId, title.trim(), body.trim());
      
      const counts = targetId === "all" ? shops.length : 1;
      onTriggerToast(`Notification broadcasted to ${counts} target(s) successfully!`);
      
      // Clean form inputs
      setTitle("");
      setBody("");
      setTargetId("all");
    } catch (err) {
      console.error(err);
      onTriggerToast("Failed to dispatch broadcast.");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-6 font-sans text-gray-800">
      
      {/* Overview Headings */}
      <div>
        <h2 className="text-xl font-extrabold tracking-tight text-gray-900 leading-none mr-2">Global Notifications Hub</h2>
        <p className="text-xs text-gray-500 mt-1">Broadcast real-time push messages, updates, or maintenance schedules to shop owners</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        
        {/* COMPOSER PANEL FORM */}
        <div className="lg:col-span-2 rounded-2xl border border-gray-200 bg-white p-5 space-y-4 shadow-xs">
          <div className="pb-3 border-b border-gray-100 flex items-center gap-2">
            <Megaphone size={16} className="text-blue-500" />
            <h3 className="text-xs font-extrabold text-gray-950 uppercase tracking-wider font-mono">Compose Broadcast</h3>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs font-bold text-gray-700">
            
            {/* Target select drop */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-mono uppercase tracking-wider text-gray-400 font-bold">
                Target Audience Recipient
              </label>
              <select
                id="notif-target"
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                className="w-full text-xs rounded-xl border border-gray-200 bg-white py-2.5 px-3 text-gray-800 font-bold focus:outline-hidden focus:border-blue-500"
              >
                <option value="all">📢 All Shop Owners (Broadcast to entire directory)</option>
                <optgroup label="Direct Shop Delivery">
                  {shops.map((s) => (
                    <option key={s.id} value={s.id}>
                      🏪 {s.name} ({s.owner_name})
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>

            {/* Title field */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-mono uppercase tracking-wider text-gray-400 font-bold">
                Notification Headline
              </label>
              <input
                id="notif-title"
                type="text"
                required
                placeholder="e.g. Action Required: System Patch Update on Render"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full text-xs rounded-xl border border-gray-200 bg-white py-2.5 px-3.5 text-gray-950 placeholder-gray-400 focus:outline-hidden focus:border-blue-500 font-bold shadow-3xs"
              />
            </div>

            {/* Body contents */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-mono uppercase tracking-wider text-gray-400 font-bold">
                Message Body Context
              </label>
              <textarea
                id="notif-body"
                required
                rows={5}
                placeholder="Provide helpful content regarding the alert, change logs, or registration details to render inside the merchants' notifications list..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full text-xs rounded-xl border border-gray-200 bg-white p-4 text-gray-950 placeholder-gray-400 focus:outline-hidden focus:border-blue-500 font-bold shadow-3xs leading-relaxed"
              />
            </div>

            {/* Submit button */}
            <div className="pt-2 flex justify-end">
              <button
                id="btn-dispatch-notif"
                type="submit"
                disabled={isSending}
                className="inline-flex h-9.5 items-center gap-2 rounded-xl bg-blue-500 hover:bg-blue-600 px-5 text-xs text-white font-bold shadow-xs border-none disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                <Send size={11} />
                <span>{isSending ? "Distributing..." : "Dispatch Broadcast"}</span>
              </button>
            </div>

          </form>
        </div>

        {/* TIPS INFO SECTION */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs flex flex-col justify-between">
          <div className="space-y-4">
            <div className="pb-3 border-b border-gray-100 flex items-center gap-2">
              <Users size={16} className="text-blue-500" />
              <h3 className="text-xs font-extrabold text-gray-950 uppercase tracking-wider font-mono">Broadcast Scope</h3>
            </div>

            <div className="space-y-3.5 text-xs text-gray-600 leading-relaxed font-semibold">
              <p>
                <strong>Recipient mapping:</strong> Selecting "All Shop Owners" automatically dispatches individual message alerts to all {shops.length} listed shop properties inside the application cluster.
              </p>
              <p>
                <strong>Delivery Mechanics:</strong> Alerts publish instantly and append to the historical dashboard on their admin boards. They are visually highlighted with a red badge, drawing direct operational attention immediately.
              </p>
              <p>
                <strong>Security note:</strong> Every push broadcast is logged to the Platform Sent Logs. These audits cannot be deleted by third-party sellers to preserve legal compliance in regulatory actions.
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-gray-50 p-3.5 border border-gray-200 mt-4 flex items-center gap-2.5 shadow-3xs text-gray-500 font-bold">
            <Clock size={16} className="text-gray-400" />
            <span className="text-[9px] font-mono uppercase tracking-wider">AUDITED SENT TRAIL</span>
          </div>
        </div>

      </div>

      {/* HISTORICAL SENT DIRECTORY SENT PANEL LOGS */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
        <div className="pb-4 border-b border-gray-100 mb-4 flex items-center gap-2">
          <History size={16} className="text-blue-500" />
          <h3 className="text-xs font-extrabold text-gray-950 uppercase tracking-wider font-mono">Platform Sent Logs Feed</h3>
        </div>

        <div className="overflow-x-auto">
          <table id="notif-history-table" className="w-full border-collapse text-left text-xs bg-white text-gray-700">
            <thead>
              <tr className="border-b border-gray-250 text-[10px] font-bold font-mono tracking-wider text-gray-500 bg-gray-50 uppercase">
                <th className="py-3 px-4">Distributed</th>
                <th className="py-3 px-4">Headline Topic</th>
                <th className="py-3 px-4">Target Audience</th>
                <th className="py-3 px-4">Delivery Volume</th>
                <th className="py-3 px-4 text-right">Routing Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-bold leading-normal">
              {notifications.map((notif) => (
                <tr id={`notif-row-${notif.id}`} key={notif.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="py-3 px-4 font-mono text-[10px] text-gray-450">
                    {new Date(notif.created_at).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}
                  </td>
                  <td className="py-3 px-4 text-gray-905">
                    <div>
                      <span className="text-gray-950 font-extrabold block leading-tight">{notif.title}</span>
                      <p className="line-clamp-1 text-[11px] text-gray-500 mt-1 font-semibold font-sans">
                        {notif.body}
                      </p>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1 text-[10px] text-blue-600 border border-blue-200">
                      {notif.recipient_id === "all" ? <Users size={10} /> : <Store size={10} />}
                      <span>{notif.recipient_name}</span>
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-gray-700">
                    {notif.recipient_count} recipient(s)
                  </td>
                  <td className="py-3 px-4 text-right">
                    <span className="inline-flex items-center gap-1 text-[10px] uppercase font-mono tracking-wider font-bold text-green-700 bg-green-50 px-2.5 py-1 rounded-full border border-green-200 shadow-3xs">
                      <CheckCircle2 size={10} />
                      <span>{notif.status}</span>
                    </span>
                  </td>
                </tr>
              ))}

              {notifications.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-gray-450">
                    <FileText size={24} className="mx-auto mb-2 text-gray-300" />
                    <span>No notifications dispatched on this session logs.</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
