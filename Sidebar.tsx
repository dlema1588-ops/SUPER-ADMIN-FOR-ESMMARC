import React from "react";
import {
  LayoutDashboard,
  Store,
  Video,
  Flag,
  MessageSquare,
  Bell,
  BarChart3,
  Settings,
  LogOut,
  X,
  ShieldCheck
} from "lucide-react";

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  pendingVideoCount: number;
  unreadMessageCount: number;
  activeSidebar: boolean;
  setActiveSidebar: (active: boolean) => void;
  onLogout: () => void;
}

export default function Sidebar({
  currentTab,
  setCurrentTab,
  pendingVideoCount,
  unreadMessageCount,
  activeSidebar,
  setActiveSidebar,
  onLogout
}: SidebarProps) {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "shops", label: "Shops", icon: Store },
    { id: "verification", label: "Verification", icon: ShieldCheck },
    { id: "videos", label: "Videos Approval", icon: Video, badge: pendingVideoCount },
    { id: "features", label: "Feature Flags", icon: Flag },
    { id: "messaging", label: "Messaging", icon: MessageSquare, badge: unreadMessageCount },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "settings", label: "Settings", icon: Settings }
  ];

  return (
    <>
      {/* Mobile Sidebar overlay */}
      {activeSidebar && (
        <div
          id="sidebar-overlay"
          className="fixed inset-0 z-40 bg-black/30 backdrop-blur-xs md:hidden"
          onClick={() => setActiveSidebar(false)}
        />
      )}

      <aside
        id="sidebar"
        className={`fixed top-0 bottom-0 left-0 z-50 flex w-64 flex-col border-r border-gray-200 bg-gray-50 transition-transform duration-300 md:static md:translate-x-0 ${
          activeSidebar ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Head/Logo */}
        <div className="flex h-16 items-center justify-between px-6 border-b border-gray-200 bg-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500 font-bold text-white shadow-md">
              E
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-gray-900 leading-none">ESMARC</h1>
              <p className="text-[10px] font-mono text-gray-550 font-semibold tracking-wider mt-0.5 uppercase">SUPER ADMIN</p>
            </div>
          </div>
          <button
            id="sidebar-close-btn"
            className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 hover:text-black md:hidden"
            onClick={() => setActiveSidebar(false)}
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Admin List */}
        <nav className="flex-1 space-y-1.5 px-3 py-6 overflow-y-auto bg-gray-50">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                id={`sidebar-item-${item.id}`}
                key={item.id}
                onClick={() => {
                  setCurrentTab(item.id);
                  setActiveSidebar(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-xs font-semibold transition-all ${
                  isActive
                    ? "bg-blue-50 text-blue-600 shadow-2xs"
                    : "text-gray-600 hover:bg-white hover:text-gray-900 border border-transparent hover:border-gray-200/50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon size={16} className={isActive ? "text-blue-500" : "text-gray-450"} />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white shadow-xs">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Profile Card / Signout */}
        <div className="border-t border-gray-200 p-4 bg-gray-50 shrink-0">
          <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-3 mb-3 shadow-2xs">
            <div className="relative h-9 w-9 overflow-hidden rounded-full border border-gray-100 bg-gray-50 shadow-inner">
              <img
                src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=80&h=80&fit=crop&q=80"
                alt="Lema Profile"
                className="h-full w-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-green-500 ring-2 ring-white" />
            </div>
            <div className="flex-1 overflow-hidden">
              <h4 className="truncate text-xs font-bold text-gray-900 leading-none">Lema</h4>
              <p className="truncate text-[10px] font-mono text-gray-500 mt-1">lema@esmarc.com</p>
            </div>
          </div>

          <button
            id="sidebar-logout-btn"
            onClick={onLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-xs font-bold text-red-500 hover:bg-red-50 transition-colors"
          >
            <LogOut size={13} />
            <span>Logout Account</span>
          </button>
        </div>
      </aside>
    </>
  );
}
