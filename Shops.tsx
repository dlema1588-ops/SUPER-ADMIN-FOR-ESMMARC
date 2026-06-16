import React, { useState, useMemo } from "react";
import {
  Search,
  ArrowUpDown,
  X,
  Store,
  DollarSign,
  ShoppingCart,
  Users,
  Eye,
  ToggleLeft,
  ToggleRight,
  Send,
  MessageSquare,
  MapPin,
  Phone,
  Mail,
  Sliders,
  Check,
  Info,
  Plus
} from "lucide-react";
import { Shop } from "../types";

interface ShopsProps {
  shops: Shop[];
  onToggleActive: (shopId: string, isActive: boolean) => Promise<void>;
  onUpdateFeatureFlag: (shopId: string, feature: string, enabled: boolean) => Promise<void>;
  onSendDirectNotification: (shopId: string, title: string, body: string) => Promise<void>;
  onOpenMessageThread: (recipientId: string) => void;
  selectedShopIdFromGlobal: string | null;
  clearGlobalSelectedShopId: () => void;
  onCreateShop: (shop: {
    name: string;
    subdomain: string;
    category: string;
    description: string;
    address: string;
    phone: string;
    owner_email: string;
  }) => Promise<void>;
}

type SortField = "name" | "revenue" | "orders" | "customers" | "created_at";
type SortOrder = "asc" | "desc";

export default function Shops({
  shops,
  onToggleActive,
  onUpdateFeatureFlag,
  onSendDirectNotification,
  onOpenMessageThread,
  selectedShopIdFromGlobal,
  clearGlobalSelectedShopId,
  onCreateShop
}: ShopsProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState<SortField>("revenue");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8; // Good limit for dense listing views

  // Status Filter State
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "pending" | "inactive">("all");

  // Add Shop Modal / Form States
  const [showAddModal, setShowAddModal] = useState(false);
  const [addName, setAddName] = useState("");
  const [addSubdomain, setAddSubdomain] = useState("");
  const [addCategory, setAddCategory] = useState("Electronics");
  const [addDescription, setAddDescription] = useState("");
  const [addAddress, setAddAddress] = useState("");
  const [addPhone, setAddPhone] = useState("");
  const [addOwnerEmail, setAddOwnerEmail] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [addError, setAddError] = useState("");

  // Selected Shop in Modal details
  const [selectedShopId, setSelectedShopId] = useState<string | null>(null);
  
  // Direct Action Sub-Modals or state boards
  const [showNotificationForm, setShowNotificationForm] = useState(false);
  const [notifTitle, setNotifTitle] = useState("");
  const [notifBody, setNotifBody] = useState("");
  const [notifSending, setNotifSending] = useState(false);
  const [notifSuccessMessage, setNotifSuccessMessage] = useState("");

  const activeShopId = selectedShopIdFromGlobal || selectedShopId;
  const currentSelectedShop = useMemo(() => {
    return shops.find(s => s.id === activeShopId) || null;
  }, [shops, activeShopId]);

  // Handle global triggers
  React.useEffect(() => {
    if (selectedShopIdFromGlobal) {
      setSelectedShopId(selectedShopIdFromGlobal);
    }
  }, [selectedShopIdFromGlobal]);

  const handleCloseModal = () => {
    setSelectedShopId(null);
    clearGlobalSelectedShopId();
    setShowNotificationForm(false);
    setNotifTitle("");
    setNotifBody("");
    setNotifSuccessMessage("");
  };

  // Sort and filter logic
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("desc");
    }
    setCurrentPage(1);
  };

  const filteredAndSortedShops = useMemo(() => {
    let result = [...shops];

    // Filter by status tab
    if (statusFilter !== "all") {
      if (statusFilter === "active") {
        result = result.filter(shop => shop.is_active);
      } else if (statusFilter === "inactive") {
        result = result.filter(shop => !shop.is_active);
      } else if (statusFilter === "pending") {
        result = result.filter(shop => shop.verification_status === "agreement_sent" || shop.verification_status === "signed" || shop.verification_status === "unverified" || !shop.is_active);
      }
    }

    // Filter by search
    if (searchTerm.trim() !== "") {
      const query = searchTerm.toLowerCase();
      result = result.filter(shop =>
        shop.name.toLowerCase().includes(query) ||
        shop.owner_name.toLowerCase().includes(query) ||
        shop.category.toLowerCase().includes(query) ||
        (shop.owner_email && shop.owner_email.toLowerCase().includes(query))
      );
    }

    // Sort
    result.sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      if (typeof valA === "string") {
        return sortOrder === "asc"
          ? (valA as string).localeCompare(valB as string)
          : (valB as string).localeCompare(valA as string);
      } else {
        return sortOrder === "asc"
          ? (valA as number) - (valB as number)
          : (valB as number) - (valA as number);
      }
    });

    return result;
  }, [shops, searchTerm, sortField, sortOrder, statusFilter]);

  // Page index limits
  const totalPages = Math.max(1, Math.ceil(filteredAndSortedShops.length / itemsPerPage));
  const paginatedShops = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredAndSortedShops.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredAndSortedShops, currentPage]);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Dispatch Quick Notification
  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentSelectedShop || !notifTitle.trim() || !notifBody.trim()) return;

    setNotifSending(true);
    try {
      await onSendDirectNotification(currentSelectedShop.id, notifTitle, notifBody);
      setNotifSuccessMessage(`Notification successfully dispatched to "${currentSelectedShop.name}".`);
      setNotifTitle("");
      setNotifBody("");
      setTimeout(() => setNotifSuccessMessage(""), 4000);
    } catch (err) {
      console.error(err);
    } finally {
      setNotifSending(false);
    }
  };

  const handleAddShopSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addName.trim() || !addSubdomain.trim() || !addOwnerEmail.trim() || isAdding) return;

    setIsAdding(true);
    setAddError("");
    try {
      await onCreateShop({
        name: addName.trim(),
        subdomain: addSubdomain.trim(),
        category: addCategory,
        description: addDescription.trim(),
        address: addAddress.trim(),
        phone: addPhone.trim(),
        owner_email: addOwnerEmail.trim()
      });
      
      // Reset State
      setAddName("");
      setAddSubdomain("");
      setAddCategory("Electronics");
      setAddDescription("");
      setAddAddress("");
      setAddPhone("");
      setAddOwnerEmail("");
      setShowAddModal(false);
    } catch (err: any) {
      console.error(err);
      setAddError(err.message || "Failed to create shop.");
    } finally {
      setIsAdding(false);
    }
  };

  // Render helpers
  const formatUSD = (val: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0
    }).format(val);
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-gray-900 leading-none">Registered Stores</h2>
          <p className="text-xs text-gray-500 mt-1">Total active tenants indexed: {shops.length}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* "+ Add Shop" Button (Super Admin Exclusive) */}
          <button
            id="btn-add-shop"
            onClick={() => setShowAddModal(true)}
            className="inline-flex h-9.5 items-center gap-2 rounded-xl bg-blue-500 hover:bg-blue-600 px-4 text-xs text-white font-bold shadow-xs transition border-none cursor-pointer"
          >
            <Plus size={14} />
            <span>Add Shop</span>
          </button>

          {/* Search Input bar */}
          <div id="search-container" className="relative w-full sm:w-64">
            <input
              id="shop-search-input"
              type="text"
              placeholder="Search store or owner..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full rounded-xl border border-gray-200 bg-white py-2 pl-9 pr-4 text-xs text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-hidden shadow-2xs transition"
            />
            <Search size={13} className="absolute left-3 top-2.5 text-gray-400" />
          </div>
        </div>
      </div>

      {/* Status Filtering Tabs bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-2.5 rounded-2xl border border-gray-200 shadow-3xs">
        <div className="flex bg-gray-50 p-1 rounded-xl border border-gray-200 shadow-3xs">
          {[
            { id: "all", label: "📢 All Shops" },
            { id: "active", label: "🟢 Active Only" },
            { id: "pending", label: "🟡 Pending/Unverified" },
            { id: "inactive", label: "🔴 Inactive" }
          ].map((tab) => (
            <button
              id={`tab-shops-filter-${tab.id}`}
              key={tab.id}
              onClick={() => {
                setStatusFilter(tab.id as any);
                setCurrentPage(1);
              }}
              className={`px-3 py-1 rounded-lg text-[10px] uppercase font-mono font-bold transition ${
                statusFilter === tab.id ? "bg-blue-500 text-white shadow-2xs" : "text-gray-450 hover:text-black"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wider px-2">
          Filtered directory contains: {filteredAndSortedShops.length} stores
        </div>
      </div>

      {/* Directory Table layout */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xs">
        <div className="overflow-x-auto">
          <table id="shops-table" className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-[10px] font-bold font-mono tracking-wider text-gray-500 uppercase">
                <th className="px-5 py-4">Shop & Category</th>
                <th className="px-5 py-4">Contact Owner</th>
                <th className="px-5 py-4 cursor-pointer hover:bg-gray-100" onClick={() => handleSort("revenue")}>
                  <div id="header-revenue" className="flex items-center gap-1.5">
                    <span>Revenue</span>
                    <ArrowUpDown size={12} className={sortField === "revenue" ? "text-blue-505" : "text-gray-400"} />
                  </div>
                </th>
                <th className="px-5 py-4 cursor-pointer hover:bg-gray-100" onClick={() => handleSort("orders")}>
                  <div id="header-orders" className="flex items-center gap-1.5">
                    <span>Orders</span>
                    <ArrowUpDown size={12} className={sortField === "orders" ? "text-blue-505" : "text-gray-400"} />
                  </div>
                </th>
                <th className="px-5 py-4 cursor-pointer hover:bg-gray-100" onClick={() => handleSort("customers")}>
                  <div id="header-customers" className="flex items-center gap-1.5">
                    <span>Customers</span>
                    <ArrowUpDown size={12} className={sortField === "customers" ? "text-blue-505" : "text-gray-400"} />
                  </div>
                </th>
                <th className="px-5 py-4">SLA Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-700 font-medium">
              {paginatedShops.map((shop) => (
                <tr
                  id={`shop-row-${shop.id}`}
                  key={shop.id}
                  className="hover:bg-gray-50/50 group transition-colors"
                >
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 overflow-hidden rounded-lg bg-gray-50 border border-gray-200 p-0.5 shrink-0 shadow-2xs">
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
                        <p className="text-[10px] text-gray-450 mt-0.5">{shop.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-[11px]">
                    <div>
                      <span className="text-gray-800 block font-bold">{shop.owner_name}</span>
                      <span className="text-gray-450 block text-[10px] mt-0.5">{shop.owner_email}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs font-bold text-gray-950">
                    {formatUSD(shop.revenue)}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-gray-600">
                    {shop.orders.toLocaleString()}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-gray-500">
                    {shop.customers.toLocaleString()}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      shop.is_active
                        ? "bg-green-50 text-green-700 border border-green-200"
                        : "bg-gray-100 text-gray-500 border border-gray-200"
                    }`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${shop.is_active ? "bg-green-500 animate-pulse" : "bg-gray-400"}`} />
                      <span>{shop.is_active ? "Active" : "Inactive"}</span>
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right animate-transition">
                    <button
                      id={`btn-view-shop-${shop.id}`}
                      onClick={() => setSelectedShopId(shop.id)}
                      className="inline-flex h-7 items-center justify-center gap-1.5 rounded-xl bg-white px-3 hover:bg-gray-50 text-xs text-blue-500 font-bold border border-gray-200 hover:border-gray-300 transition"
                    >
                      <Eye size={12} />
                      <span>Inspect</span>
                    </button>
                  </td>
                </tr>
              ))}

              {filteredAndSortedShops.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-gray-400 text-xs">
                    <Store size={28} className="mx-auto mb-2 text-gray-300" />
                    <span className="font-semibold block">No shops meet query filters</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination controls */}
      {totalPages > 1 && (
        <div id="pagination" className="flex items-center justify-between pt-2">
          <p className="text-[11px] text-gray-400 font-mono font-bold uppercase">
            Showing {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, filteredAndSortedShops.length)} of {filteredAndSortedShops.length} entries
          </p>
          <div className="flex gap-2">
            <button
              id="pg-prev-btn"
              disabled={currentPage === 1}
              onClick={() => handlePageChange(currentPage - 1)}
              className="px-3 py-1.5 rounded-xl border border-gray-200 bg-white text-[11px] text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition font-semibold"
            >
              Previous
            </button>
            <span className="flex items-center px-3.5 text-[11px] text-gray-800 font-mono font-bold">
              {currentPage} / {totalPages}
            </span>
            <button
              id="pg-next-btn"
              disabled={currentPage === totalPages}
              onClick={() => handlePageChange(currentPage + 1)}
              className="px-3 py-1.5 rounded-xl border border-gray-200 bg-white text-[11px] text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition font-semibold"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* SHOP DETAIL MODAL INTERACTIVE */}
      {currentSelectedShop && (
        <div
          id="shop-modal-container"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-black/45 backdrop-blur-xs"
        >
          {/* Modal content box */}
          <div className="relative w-full max-w-3xl rounded-3xl border border-gray-250 bg-white shadow-2xl p-0 overflow-hidden text-gray-800 flex flex-col max-h-[92vh] animate-fade-in">
            
            {/* Custom Banner visual */}
            <div className="relative h-36 w-full bg-gray-100 shrink-0">
              <img
                src={currentSelectedShop.banner_url || "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1000&q=80"}
                alt="Banner decoration"
                className="h-full w-full object-cover opacity-80"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-linear-to-t from-white to-transparent" />
              
              <button
                id="modal-close-btn"
                onClick={handleCloseModal}
                className="absolute top-4 right-4 h-8 w-8 rounded-full bg-white/90 hover:bg-white text-gray-750 flex items-center justify-center border border-gray-250 hover:text-black transition shadow-sm"
              >
                <X size={15} />
              </button>

              <div className="absolute bottom-[-16px] left-6 flex items-end gap-4">
                <div className="h-16 w-16 overflow-hidden rounded-xl bg-white border border-gray-200 p-0.5 shadow-md shrink-0">
                  <img
                    src={currentSelectedShop.logo_url}
                    alt={currentSelectedShop.name}
                    className="h-full w-full rounded-lg object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="pb-4">
                  <h3 className="text-lg font-extrabold text-gray-900 leading-none mb-1.5">{currentSelectedShop.name}</h3>
                  <span className="text-[10px] uppercase font-bold bg-blue-50 text-blue-600 border border-blue-200 px-2 py-0.5 rounded-md">
                    {currentSelectedShop.category}
                  </span>
                </div>
              </div>
            </div>

            {/* Scrollable Modal Content */}
            <div className="flex-1 overflow-y-auto p-6 pt-9 space-y-6">
              
              {/* Short stats summary block */}
              <div className="grid grid-cols-3 gap-4">
                <div className="rounded-2xl border border-gray-200 bg-gray-50/50 p-4 flex flex-col justify-center shadow-2xs">
                  <span className="text-[9px] uppercase font-bold font-mono tracking-wider text-gray-400 flex items-center gap-1">
                    <DollarSign size={11} className="text-blue-550" />
                    <span>Total Revenue</span>
                  </span>
                  <span className="text-base font-extrabold text-gray-900 mt-1 font-mono">
                    {formatUSD(currentSelectedShop.revenue)}
                  </span>
                </div>
                <div className="rounded-2xl border border-gray-200 bg-gray-50/50 p-4 flex flex-col justify-center shadow-2xs">
                  <span className="text-[9px] uppercase font-bold font-mono tracking-wider text-gray-400 flex items-center gap-1">
                    <ShoppingCart size={11} className="text-green-550" />
                    <span>Total Volume</span>
                  </span>
                  <span className="text-base font-extrabold text-gray-800 mt-1 font-mono">
                    {currentSelectedShop.orders} orders
                  </span>
                </div>
                <div className="rounded-2xl border border-gray-200 bg-gray-50/50 p-4 flex flex-col justify-center shadow-2xs">
                  <span className="text-[9px] uppercase font-bold font-mono tracking-wider text-gray-400 flex items-center gap-1">
                    <Users size={11} className="text-purple-550" />
                    <span>Unique Customers</span>
                  </span>
                  <span className="text-base font-extrabold text-gray-700 mt-1 font-mono">
                    {currentSelectedShop.customers} buyers
                  </span>
                </div>
              </div>

              {/* TWO ROWS layout: Info panel & Action Console */}
              <div className="grid gap-6 md:grid-cols-2">
                
                {/* Left Side: General Profile Description */}
                <div className="space-y-4">
                  <div>
                    <h4 className="text-[10px] font-mono uppercase tracking-wider text-gray-450 mb-2 font-bold">Merchant Description</h4>
                    <p className="text-xs text-gray-600 text-justify leading-relaxed font-semibold">
                      {currentSelectedShop.description || "No customized merchant profile description supplied."}
                    </p>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-gray-150">
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <Mail size={13} className="text-gray-400" />
                      <span className="font-semibold">{currentSelectedShop.owner_email || "no-email@registered.com"}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <Phone size={13} className="text-gray-400" />
                      <span className="font-semibold">{currentSelectedShop.phone || "No telephone provided"}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <MapPin size={13} className="text-gray-400" />
                      <span className="truncate font-semibold">{currentSelectedShop.address || "Address unspecified"}</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-gray-150 flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-600">Custom Brand Color</span>
                    <div className="flex items-center gap-2">
                      <div className="h-4 w-4 rounded-full border border-gray-200 shadow-2xs" style={{ backgroundColor: currentSelectedShop.theme_color }} />
                      <span className="text-xs font-mono font-bold text-gray-500">{currentSelectedShop.theme_color}</span>
                    </div>
                  </div>
                </div>

                {/* Right Side: Administrative Actions */}
                <div className="space-y-4 rounded-2xl border border-gray-200 bg-gray-50/45 p-4 shadow-2xs">
                  <h4 className="text-[10px] font-mono uppercase tracking-wider text-gray-450 font-bold mb-2">Platform Controls</h4>
                  
                  {/* Active Toggle Control */}
                  <div className="flex items-center justify-between rounded-xl bg-white p-3 border border-gray-200 shadow-3xs">
                    <div>
                      <h5 className="text-xs font-bold text-gray-900">Merchant Status</h5>
                      <p className="text-[10px] text-gray-500 mt-0.5">Toggle overall store visibility</p>
                    </div>
                    <button
                      id="action-toggle-active-btn"
                      onClick={() => onToggleActive(currentSelectedShop.id, !currentSelectedShop.is_active)}
                      className={`transition-colors focus:outline-hidden ${currentSelectedShop.is_active ? "text-green-500 hover:text-green-600" : "text-gray-300 hover:text-gray-400"}`}
                    >
                      {currentSelectedShop.is_active ? <ToggleRight size={38} /> : <ToggleLeft size={38} />}
                    </button>
                  </div>

                  {/* Feature Lock toggles panel inside modal */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[9px] font-mono uppercase tracking-wider text-gray-400 mb-1 font-bold">
                      <span>Feature Provisioning</span>
                      <Sliders size={11} className="text-gray-400" />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {["video", "analytics", "messaging", "notifications"].map((feat) => {
                        const isEnabled = !!currentSelectedShop.feature_flags[feat];
                        return (
                          <button
                            id={`action-flag-${feat}-btn`}
                            key={feat}
                            onClick={() => onUpdateFeatureFlag(currentSelectedShop.id, feat, !isEnabled)}
                            className={`flex items-center justify-between rounded-xl px-2.5 py-2 text-[11px] font-bold border transition-all ${
                              isEnabled
                                ? "bg-blue-50 border-blue-200 text-blue-600 shadow-2xs"
                                : "bg-white border-gray-200 text-gray-450 hover:bg-gray-100 hover:text-gray-800"
                            }`}
                          >
                            <span className="capitalize">{feat}</span>
                            <span className={`h-1.5 w-1.5 rounded-full ${isEnabled ? "bg-blue-500 animate-pulse" : "bg-gray-300"}`} />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Shortcuts or Messaging Redirect */}
                  <div className="flex gap-2">
                    <button
                      id="action-chat-btn"
                      onClick={() => {
                        handleCloseModal();
                        onOpenMessageThread(currentSelectedShop.owner_id);
                      }}
                      className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-blue-500 hover:bg-blue-600 text-xs text-white font-bold py-2.5 transition shadow-xs"
                    >
                      <MessageSquare size={13} />
                      <span>Chat with Owner</span>
                    </button>
                    
                    <button
                      id="toggle-notif-form-btn"
                      onClick={() => setShowNotificationForm(!showNotificationForm)}
                      className="flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-gray-100 text-xs text-gray-700 border border-gray-250 px-4 py-2.5 font-bold transition shadow-2xs"
                    >
                      <span>Alert</span>
                    </button>
                  </div>
                </div>

              </div>

              {/* Notification Subform overlay */}
              {showNotificationForm && (
                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/30 space-y-3 animate-slide-in">
                  <div className="flex items-center justify-between pb-1.5 border-b border-blue-100">
                    <h5 className="text-xs font-bold text-gray-900">Send Direct Notification</h5>
                    <button
                      id="close-notif-subpanel-btn"
                      onClick={() => setShowNotificationForm(false)}
                      className="text-xs text-gray-400 hover:text-gray-900 font-bold"
                    >
                      Dismiss
                    </button>
                  </div>

                  {notifSuccessMessage ? (
                    <div className="flex items-center gap-2 text-xs text-gray-900 bg-white border border-gray-200 rounded-xl p-3 font-bold shadow-2xs">
                      <Check size={14} className="text-green-500" />
                      <span>{notifSuccessMessage}</span>
                    </div>
                  ) : (
                    <form onSubmit={handleSendNotification} className="space-y-3">
                      <div>
                        <input
                          id="notif-form-title"
                          type="text"
                          required
                          placeholder="Notification Title (e.g. KYC Clearance Due)"
                          value={notifTitle}
                          onChange={(e) => setNotifTitle(e.target.value)}
                          className="w-full text-xs rounded-xl border border-gray-200 bg-white p-2.5 text-gray-900 placeholder-gray-400 focus:outline-hidden focus:border-blue-500 shadow-2xs"
                        />
                      </div>
                      <div>
                        <textarea
                          id="notif-form-body"
                          required
                          rows={2}
                          placeholder="Content will be displayed on the customer admin notifications bell panel..."
                          value={notifBody}
                          onChange={(e) => setNotifBody(e.target.value)}
                          className="w-full text-xs rounded-xl border border-gray-200 bg-white p-2.5 text-gray-900 placeholder-gray-400 focus:outline-hidden focus:border-blue-500 shadow-2xs"
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          id="submit-subnotif-btn"
                          type="submit"
                          disabled={notifSending}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-500 hover:bg-blue-600 px-4 py-2 text-xs text-white font-bold transition shadow-xs"
                        >
                          <Send size={11} />
                          <span>{notifSending ? "Sending..." : "Dispatch Alert"}</span>
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}

            </div>

            {/* Footer metadata block */}
            <div className="border-t border-gray-255 bg-gray-50 p-4 flex items-center justify-between text-[10px] text-gray-450 font-mono font-bold uppercase shrink-0">
              <span>OWNER COMPLIANCE ID: {currentSelectedShop.owner_id}</span>
              <span>INDEX DATE: {new Date(currentSelectedShop.created_at).toLocaleDateString()}</span>
            </div>

          </div>
        </div>
      )}

      {/* "+ ADD SHOP" DIALOG MODEL (SUPER ADMIN COMPLIANCE) */}
      {showAddModal && (
        <div
          id="add-shop-modal-container"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-black/45 backdrop-blur-xs"
        >
          <div className="relative w-full max-w-lg rounded-3xl border border-gray-200 bg-white shadow-2xl p-0 overflow-hidden text-gray-800 flex flex-col max-h-[92vh] animate-fade-in">
            
            {/* Header branding lock */}
            <div className="flex items-center justify-between p-5 border-b border-gray-150 bg-gray-50/50 shrink-0">
              <div className="flex items-center gap-2.5">
                <Store size={18} className="text-blue-500" />
                <div>
                  <h3 className="text-sm font-extrabold text-gray-900 leading-none">Provision New Tenant Store</h3>
                  <p className="text-[10px] text-gray-450 mt-1 font-semibold font-mono uppercase tracking-wider">Super Admin Exclusive Console</p>
                </div>
              </div>
              <button
                id="close-add-modal-btn"
                onClick={() => setShowAddModal(false)}
                className="h-8 w-8 rounded-full bg-white hover:bg-gray-100 text-gray-500 hover:text-black flex items-center justify-center border border-gray-250 transition shadow-2xs"
              >
                <X size={14} />
              </button>
            </div>

            {/* Error alerts banner */}
            {addError && (
              <div className="bg-red-50 border-y border-red-150 py-2.5 px-5 text-[11px] font-bold text-red-600 font-mono">
                ⚠️ Error: {addError}
              </div>
            )}

            {/* Scrollable Form parameters */}
            <form onSubmit={handleAddShopSubmit} className="flex-1 overflow-y-auto p-6 space-y-4 text-xs font-bold text-gray-700">
              
              <div className="grid gap-4 sm:grid-cols-2">
                
                {/* Store title */}
                <div className="space-y-1.5Col span-2">
                  <label htmlFor="add-shop-name" className="block text-[10px] font-mono uppercase tracking-wider text-gray-400 font-bold col-span-2">
                    Shop Name *
                  </label>
                  <input
                    id="add-shop-name"
                    type="text"
                    required
                    placeholder="e.g. Apex Sportswear"
                    value={addName}
                    onChange={(e) => setAddName(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-white py-2.5 px-3.5 text-gray-900 placeholder-gray-400 focus:outline-hidden focus:border-blue-500 font-bold shadow-3xs"
                  />
                </div>

                {/* Subdomain */}
                <div className="space-y-1.5">
                  <label htmlFor="add-shop-subdomain" className="block text-[10px] font-mono uppercase tracking-wider text-gray-400 font-bold">
                    Subdomain Prefix *
                  </label>
                  <div className="relative">
                    <input
                      id="add-shop-subdomain"
                      type="text"
                      required
                      placeholder="apex"
                      value={addSubdomain}
                      onChange={(e) => setAddSubdomain(e.target.value.toLowerCase().replace(/[^a-z0-9-]/gi, ""))}
                      className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-3.5 pr-20 text-gray-900 placeholder-gray-400 focus:outline-hidden focus:border-blue-500 font-bold shadow-3xs"
                    />
                    <span className="absolute right-3 top-3 text-[10px] font-mono text-gray-400">.esmarc.com</span>
                  </div>
                </div>

                {/* Classification Category dropdown */}
                <div className="space-y-1.5">
                  <label htmlFor="add-shop-category" className="block text-[10px] font-mono uppercase tracking-wider text-gray-400 font-bold">
                    Shop Category Group *
                  </label>
                  <select
                    id="add-shop-category"
                    value={addCategory}
                    onChange={(e) => setAddCategory(e.target.value)}
                    className="w-full h-10 rounded-xl border border-gray-200 bg-white px-3 text-gray-950 font-bold focus:outline-hidden shadow-3xs"
                  >
                    <option value="Electronics">Electronics & Gadgets</option>
                    <option value="Clothing">Fashion & Clothing</option>
                    <option value="Home & Kitchen">Home & Kitchenwares</option>
                    <option value="Groceries">Supermarket & Groceries</option>
                    <option value="Cosmetics">Cosmetics & Fragrances</option>
                    <option value="Autoparts">Automotive Parts</option>
                    <option value="Services">Digital Services & SLA</option>
                  </select>
                </div>

                {/* Contact Email */}
                <div className="space-y-1.5 sm:col-span-2">
                  <label htmlFor="add-shop-email" className="block text-[10px] font-mono uppercase tracking-wider text-gray-400 font-bold">
                    Merchant Owner Registered Email Address *
                  </label>
                  <input
                    id="add-shop-email"
                    type="email"
                    required
                    placeholder="e.g. owner@representative.com"
                    value={addOwnerEmail}
                    onChange={(e) => setAddOwnerEmail(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-white py-2.5 px-3.5 text-gray-900 placeholder-gray-400 focus:outline-hidden focus:border-blue-500 font-bold shadow-3xs"
                  />
                </div>

                {/* Telephone */}
                <div className="space-y-1.5">
                  <label htmlFor="add-shop-phone" className="block text-[10px] font-mono uppercase tracking-wider text-gray-400 font-bold">
                    Contact Phone Number
                  </label>
                  <input
                    id="add-shop-phone"
                    type="tel"
                    placeholder="+1 (555) 234-5678"
                    value={addPhone}
                    onChange={(e) => setAddPhone(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-white py-2.5 px-3.5 text-gray-900 placeholder-gray-400 focus:outline-hidden focus:border-blue-500 font-bold shadow-3xs"
                  />
                </div>

                {/* Postal Address */}
                <div className="space-y-1.5">
                  <label htmlFor="add-shop-address" className="block text-[10px] font-mono uppercase tracking-wider text-gray-400 font-bold">
                    Store Head Office Address
                  </label>
                  <input
                    id="add-shop-address"
                    type="text"
                    placeholder="e.g. 100 Apple Parkway, Cupertino, CA"
                    value={addAddress}
                    onChange={(e) => setAddAddress(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-white py-2.5 px-3.5 text-gray-900 placeholder-gray-400 focus:outline-hidden focus:border-blue-500 font-bold shadow-3xs"
                  />
                </div>

                {/* Long Description text layout */}
                <div className="space-y-1.5 sm:col-span-2">
                  <label htmlFor="add-shop-desc" className="block text-[10px] font-mono uppercase tracking-wider text-gray-400 font-bold">
                    Profile Description & Tagline
                  </label>
                  <textarea
                    id="add-shop-desc"
                    rows={3}
                    placeholder="Write a short summary regarding what the store stands for, core assets, and operational targets..."
                    value={addDescription}
                    onChange={(e) => setAddDescription(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-white p-3.5 text-gray-900 placeholder-gray-400 focus:outline-hidden focus:border-blue-500 font-semibold shadow-3xs leading-relaxed"
                  />
                </div>

              </div>

              {/* Action operations buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-150">
                <button
                  id="cancel-add-shop-btn"
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="h-9.5 px-4 rounded-xl bg-white border border-gray-200 text-gray-500 hover:text-black font-extrabold text-xs transition"
                >
                  Discard
                </button>
                <button
                  id="submit-add-shop-btn"
                  type="submit"
                  disabled={isAdding}
                  className="inline-flex h-9.5 items-center gap-1.5 rounded-xl bg-blue-500 hover:bg-blue-600 px-5 text-white font-extrabold text-xs shadow-xs border-none cursor-pointer disabled:opacity-40 transition animate-transition"
                >
                  <Plus size={13} />
                  <span>{isAdding ? "Provisioning..." : "Provision Shop"}</span>
                </button>
              </div>

            </form>

            <div className="border-t border-gray-200 bg-gray-50 p-4 font-mono text-[9px] text-gray-400 font-bold uppercase shrink-0 text-center">
              ⚠️ REGISTRATION AUTOMATICALLY SETS SLA FLAGS AND ENABLES VIDEO DRIVES
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
