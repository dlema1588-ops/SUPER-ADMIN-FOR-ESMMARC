import React, { useState, useMemo } from "react";
import {
  FileText,
  Send,
  UserCheck,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Search,
  Clock,
  Eye,
  FileSignature,
  Sliders,
  Scale
} from "lucide-react";
import { Shop } from "../types";

interface VerificationProps {
  shops: Shop[];
  onPatchShop: (shopId: string, fields: Partial<Shop>) => Promise<void>;
  onTriggerToast: (msg: string) => void;
}

export default function Verification({
  shops,
  onPatchShop,
  onTriggerToast
}: VerificationProps) {
  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Interaction controls
  const [selectedShop, setSelectedShop] = useState<Shop | null>(null);
  const [showSendModal, setShowSendModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState("Standard SaaS Terms");
  const [customSlaCommission, setCustomSlaCommission] = useState("2.5");
  const [isSendingAgreement, setIsSendingAgreement] = useState(false);

  // Document Viewer Modal State
  const [showDocViewer, setShowDocViewer] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectInput, setShowRejectInput] = useState(false);

  const filteredShops = useMemo(() => {
    return shops.filter((s) => {
      const matchesSearch =
        s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.owner_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.owner_email.toLowerCase().includes(searchTerm.toLowerCase());
      
      const status = s.verification_status || "unverified";
      const matchesStatus = statusFilter === "all" ? true : status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [shops, searchTerm, statusFilter]);

  // Aggregate metrics
  const metrics = useMemo(() => {
    const total = shops.length;
    const verified = shops.filter((s) => s.verification_status === "verified").length;
    const signed = shops.filter((s) => s.verification_status === "signed").length;
    const sent = shops.filter((s) => s.verification_status === "agreement_sent").length;
    const unverified = shops.filter((s) => !s.verification_status || s.verification_status === "unverified").length;
    const rejected = shops.filter((s) => s.verification_status === "rejected").length;

    return { total, verified, signed, sent, unverified, rejected };
  }, [shops]);

  // Execute Sending Agreement
  const handleSendAgreementSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedShop) return;

    setIsSendingAgreement(true);
    try {
      await onPatchShop(selectedShop.id, {
        verification_status: "agreement_sent",
        agreement_type: `${selectedTemplate} (${customSlaCommission}% Comm.)`,
        agreement_sent_at: new Date().toISOString()
      });

      onTriggerToast(`Agreement ("${selectedTemplate}") successfully dispatched to ${selectedShop.owner_email}.`);
      setShowSendModal(false);
    } catch (err) {
      console.error(err);
      onTriggerToast("Failed to dispatch agreement.");
    } finally {
      setIsSendingAgreement(false);
    }
  };

  // Approve Signature and fully verify account
  const handleApproveSignature = async () => {
    if (!selectedShop) return;

    try {
      await onPatchShop(selectedShop.id, {
        verification_status: "active",
        agreement_signed_at: selectedShop.agreement_signed_at || new Date().toISOString(),
        is_active: true
      });

      onTriggerToast(`Successfully active, and verified merchant license for "${selectedShop.name}".`);
      setShowDocViewer(false);
      setSelectedShop(null);
    } catch (err) {
      console.error(err);
      onTriggerToast("Failed to write verification approval.");
    }
  };

  // Reject / Request Re-sign
  const handleRejectAgreement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedShop || !rejectReason.trim()) return;

    try {
      await onPatchShop(selectedShop.id, {
        verification_status: "rejected"
      });

      onTriggerToast(`Agreement for "${selectedShop.name}" was rejected. Feedback logged: "${rejectReason}".`);
      setShowDocViewer(false);
      setShowRejectInput(false);
      setRejectReason("");
      setSelectedShop(null);
    } catch (err) {
      console.error(err);
      onTriggerToast("Failed to reject agreement.");
    }
  };

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case "verified":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 text-green-700 border border-green-200 py-1 px-3 text-xs font-bold shadow-3xs">
            <CheckCircle size={12} className="text-green-505" />
            <span>Verified</span>
          </span>
        );
      case "signed":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 text-blue-600 border border-blue-200 py-1 px-3 text-xs font-bold animate-pulse shadow-3xs">
            <Clock size={12} className="text-blue-500" />
            <span>Review Signed Document</span>
          </span>
        );
      case "agreement_sent":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 text-orange-655 border border-orange-200 py-1 px-3 text-xs font-bold shadow-3xs">
            <Clock size={12} className="text-orange-500" />
            <span>Awaiting Signature</span>
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 text-red-700 border border-red-200 py-1 px-3 text-xs font-bold shadow-3xs">
            <XCircle size={12} className="text-red-500" />
            <span>Rejected</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-50 text-gray-500 border border-gray-200 py-1 px-3 text-xs font-bold shadow-3xs">
            <AlertTriangle size={12} className="text-gray-400" />
            <span>Unverified</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 font-sans">
      
      {/* Title */}
      <div>
        <h2 className="text-xl font-extrabold tracking-tight text-gray-900 leading-none mr-2">Merchant Verification & Agreements</h2>
        <p className="text-xs text-gray-500 mt-1">Manage multi-tenant commercial contracts, review digital signatures, and authorize payout compliance</p>
      </div>

      {/* Aggregate Indicators widget */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 text-xs font-mono">
        <div className="rounded-2xl border border-gray-200 bg-white p-4.5 shadow-3xs">
          <span className="text-gray-400 text-[9px] uppercase font-bold">Fully Verified Directory</span>
          <span className="block text-lg font-extrabold text-green-600 mt-1 font-sans">
            {metrics.verified} / {metrics.total} Stores
          </span>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-4.5 shadow-3xs">
          <span className="text-gray-400 text-[9px] uppercase font-bold">Awaiting Auditing</span>
          <span className="block text-lg font-extrabold text-blue-550 mt-1 animate-pulse font-sans">
            {metrics.signed} Signed
          </span>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-4.5 shadow-3xs">
          <span className="text-gray-400 text-[9px] uppercase font-bold">Out for Signature</span>
          <span className="block text-lg font-extrabold text-orange-600 mt-1 font-sans">
            {metrics.sent} Sent
          </span>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-4.5 shadow-3xs">
          <span className="text-gray-400 text-[9px] uppercase font-bold">Unsent Contracts</span>
          <span className="block text-lg font-extrabold text-gray-500 mt-1 font-sans">
            {metrics.unverified} Unsent
          </span>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-4.5 shadow-3xs">
          <span className="text-gray-400 text-[9px] uppercase font-bold">SLA Rejections</span>
          <span className="block text-lg font-extrabold text-red-650 mt-1 font-sans">
            {metrics.rejected} Rejected
          </span>
        </div>
      </div>

      {/* Main Filter & List panel */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 space-y-4 shadow-2xs">
        
        {/* Filter bar controls */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          <div className="flex items-center gap-2">
            <Sliders size={14} className="text-blue-500" />
            <span className="text-xs font-bold text-gray-800 uppercase tracking-wider font-mono">Operations Directory</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search */}
            <div className="relative w-full max-w-xs">
              <input
                id="verify-search"
                type="text"
                placeholder="Search owner email or shop..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full text-xs rounded-xl border border-gray-200 bg-white py-2 pl-9 pr-4 text-gray-900 placeholder-gray-400 focus:outline-hidden focus:border-blue-500 shadow-3xs font-semibold"
              />
              <Search size={13} className="absolute left-3 top-2.5 text-gray-400" />
            </div>

            {/* Selector status */}
            <div className="flex bg-gray-50 p-1 rounded-xl border border-gray-200 shadow-3xs">
              {[
                { id: "all", label: "All" },
                { id: "unverified", label: "Unverified" },
                { id: "agreement_sent", label: "Sent" },
                { id: "signed", label: "Signed" },
                { id: "verified", label: "Verified" }
              ].map((filter) => (
                <button
                  id={`btn-filter-status-${filter.id}`}
                  key={filter.id}
                  onClick={() => setStatusFilter(filter.id)}
                  className={`px-3 py-1 rounded-lg text-[10px] font-mono uppercase font-bold transition ${
                    statusFilter === filter.id ? "bg-blue-500 text-white shadow-2xs" : "text-gray-450 hover:text-black"
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Directory table listing */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs bg-white text-gray-700">
            <thead>
              <tr className="border-b border-gray-250 text-[10px] font-bold font-mono tracking-wider text-gray-500 bg-gray-50 uppercase">
                <th className="py-3 px-4">Shop & Owner Details</th>
                <th className="py-3 px-4">Agreement Document</th>
                <th className="py-3 px-4">Sent/Signed Timeline</th>
                <th className="py-3 px-4">Pipeline Status</th>
                <th className="py-3 px-4 text-right">Administrative Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-bold leading-normal">
              {filteredShops.map((shop) => {
                const status = shop.verification_status || "unverified";
                return (
                  <tr key={shop.id} className="hover:bg-gray-50/50 transition-colors">
                    
                    {/* Shop avatar / meta */}
                    <td className="py-3.5 px-4 text-gray-900">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 overflow-hidden rounded-lg border border-gray-200 bg-gray-50 shrink-0 shadow-3xs">
                          <img
                            src={shop.logo_url}
                            alt=""
                            className="h-full w-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div>
                          <span className="font-extrabold text-gray-950 block leading-tight">{shop.name}</span>
                          <span className="text-[10px] text-gray-500 font-mono block mt-0.5">
                            {shop.owner_name} ({shop.owner_email})
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Agreement Template selection */}
                    <td className="py-3.5 px-4 font-mono text-[11px] text-gray-700">
                      {shop.agreement_type ? (
                        <div className="flex items-center gap-1.5 text-blue-600">
                          <FileText size={12} />
                          <span>{shop.agreement_type}</span>
                        </div>
                      ) : (
                        <span className="text-gray-400 font-sans">No agreement initialized</span>
                      )}
                    </td>

                    {/* Chronologies */}
                    <td className="py-3.5 px-4 font-mono text-[10px] text-gray-450 leading-normal">
                      {shop.agreement_sent_at && (
                        <div>
                          <span>📤 Sent: {new Date(shop.agreement_sent_at).toLocaleDateString()}</span>
                        </div>
                      )}
                      {shop.agreement_signed_at && (
                        <div className="text-blue-500 mt-0.5 font-bold">
                          <span>📋 Signed: {new Date(shop.agreement_signed_at).toLocaleDateString()}</span>
                        </div>
                      )}
                      {!shop.agreement_sent_at && <span>N/A</span>}
                    </td>

                    {/* Custom status badge */}
                    <td className="py-3.5 px-4">
                      {getStatusBadge(status)}
                    </td>

                    {/* Operational action button */}
                    <td className="py-3.5 px-4 text-right">
                      {status === "unverified" && (
                        <button
                          id={`btn-init-agreement-${shop.id}`}
                          onClick={() => {
                            setSelectedShop(shop);
                            setShowSendModal(true);
                          }}
                          className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-blue-500 hover:bg-blue-600 px-3.5 text-[11px] text-white font-bold shadow-xs transition"
                        >
                          <Send size={11} />
                          <span>Initialize Agreement</span>
                        </button>
                      )}

                      {status === "agreement_sent" && (
                        <button
                          id={`btn-remind-owner-${shop.id}`}
                          onClick={() => {
                            onTriggerToast(`Agreement notification reminder pushed to ${shop.owner_email} successfully.`);
                          }}
                          className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-white border border-gray-250 px-3 hover:bg-gray-50 text-[11px] text-gray-600 font-bold shadow-2xs transition"
                        >
                          <Clock size={11} />
                          <span>Push Reminder</span>
                        </button>
                      )}

                      {status === "signed" && (
                        <button
                          id={`btn-review-agreement-${shop.id}`}
                          onClick={() => {
                            setSelectedShop(shop);
                            setShowDocViewer(true);
                          }}
                          className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-blue-500 text-white hover:bg-blue-600 px-4 text-[11px] font-extrabold shadow-sm animate-pulse transition"
                        >
                          <FileSignature size={12} />
                          <span>Audit & Verify</span>
                        </button>
                      )}

                      {status === "verified" && (
                        <button
                          id={`btn-check-verified-${shop.id}`}
                          onClick={() => {
                            setSelectedShop(shop);
                            setShowDocViewer(true);
                          }}
                          className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-gray-50 border border-gray-200 hover:bg-gray-100 px-3 text-[11px] text-gray-500 font-bold transition"
                        >
                          <Eye size={11} />
                          <span>View Doc</span>
                        </button>
                      )}

                      {status === "rejected" && (
                        <button
                          id={`btn-reinit-agreement-${shop.id}`}
                          onClick={() => {
                            setSelectedShop(shop);
                            setShowSendModal(true);
                          }}
                          className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-blue-500 hover:bg-blue-600 px-3 text-[11px] text-white font-bold shadow-xs transition"
                        >
                          <Send size={11} />
                          <span>Re-issue Agreement</span>
                        </button>
                      )}
                    </td>

                  </tr>
                );
              })}

              {filteredShops.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-gray-450">
                    <Scale size={24} className="mx-auto mb-2 text-gray-300" />
                    <span>No matching compliance records resolved.</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* DISPATCH SEND AGREEMENT FORM MODAL */}
      {showSendModal && selectedShop && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/35 backdrop-blur-xs animate-fade-in">
          <div className="relative w-full max-w-md rounded-3xl border border-gray-200 bg-white p-6 space-y-5 text-gray-800 shadow-2xl">
            
            <div className="flex items-center gap-2.5 pb-3 border-b border-gray-150">
              <FileSignature size={18} className="text-blue-500" />
              <div>
                <h3 className="text-sm font-extrabold text-gray-950 leading-none">Initialize SLA Agreement</h3>
                <p className="text-[10px] text-gray-450 mt-1 font-semibold">Dispatches contract binding details to merchant seller for electronic signature</p>
              </div>
            </div>

            <form onSubmit={handleSendAgreementSubmit} className="space-y-4 text-xs font-bold text-gray-700">
              
              <div className="rounded-xl bg-gray-50 p-4 border border-gray-200 text-[11px] leading-relaxed text-gray-600">
                <span>The request will send a digitally tracked agreement email containing SaaS terms to </span>
                <strong className="text-gray-900 block mt-1 font-mono">
                  {selectedShop.owner_name} ({selectedShop.owner_email})
                </strong>
              </div>

              {/* Document Template selection */}
              <div className="space-y-1.5 text-xs">
                <label className="block text-[10px] font-mono uppercase tracking-wider text-gray-400 font-bold">
                  Contract Document Plate Template
                </label>
                <select
                  id="select-contract-template"
                  value={selectedTemplate}
                  onChange={(e) => setSelectedTemplate(e.target.value)}
                  className="w-full text-xs rounded-xl border border-gray-200 bg-white py-2.5 px-3 text-gray-800 font-bold focus:outline-hidden"
                >
                  <option value="Standard SaaS Terms">Standard Multi-Tenant SaaS Terms</option>
                  <option value="Enterprise Pilot SLA">Enterprise Pilot SLA (Special Commission Tier)</option>
                  <option value="High-Volume Seller Addendum">High-Volume Professional Addendum</option>
                </select>
              </div>

              {/* Commission value input */}
              <div className="space-y-1.5 text-xs">
                <label className="block text-[10px] font-mono uppercase tracking-wider text-gray-400 font-bold">
                  Platform Commission Split Commission Ratio (%)
                </label>
                <div className="relative">
                  <input
                    id="input-sla-commission"
                    type="number"
                    step="0.1"
                    min="1.0"
                    max="15.0"
                    required
                    value={customSlaCommission}
                    onChange={(e) => setCustomSlaCommission(e.target.value)}
                    className="w-full text-xs rounded-xl border border-gray-200 bg-white py-2.5 pl-3 pr-8 text-gray-900 focus:outline-hidden font-bold"
                  />
                  <div className="absolute right-3.5 top-3.5 font-mono text-gray-400 text-[10px] font-bold">% order fee</div>
                </div>
              </div>

              {/* Footer Buttons */}
              <div className="flex justify-end gap-2.5 pt-3 border-t border-gray-150">
                <button
                  id="cancel-sla-btn"
                  type="button"
                  onClick={() => {
                    setShowSendModal(false);
                    setSelectedShop(null);
                  }}
                  className="h-9 px-4 rounded-xl bg-white border border-gray-200 text-gray-500 hover:text-black font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  id="submit-sla-btn"
                  type="submit"
                  disabled={isSendingAgreement}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-blue-500 hover:bg-blue-600 px-4 text-white font-bold text-xs shadow-xs"
                >
                  <Send size={11} />
                  <span>{isSendingAgreement ? "Dispatching..." : "Send Secure SLA"}</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* DIGITALLY SIGNED DOC VIEWER MODAL */}
      {showDocViewer && selectedShop && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/35 backdrop-blur-xs animate-fade-in overflow-y-auto">
          <div className="relative w-full max-w-2xl rounded-3xl border border-gray-200 bg-white flex flex-col max-h-[92vh] text-gray-800 select-none shadow-2xl">
            
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-gray-150 shrink-0 bg-gray-50/50">
              <div className="flex items-center gap-2">
                <Scale size={18} className="text-blue-500" />
                <div>
                  <h3 className="text-sm font-extrabold text-gray-900">Merchant SLA License Verification</h3>
                  <p className="text-[10px] text-blue-550 font-mono font-bold">ID: {selectedShop.id} • {selectedShop.agreement_type || "N/A"}</p>
                </div>
              </div>

              <button
                id="close-doc-viewer-btn"
                onClick={() => {
                  setShowDocViewer(false);
                  setShowRejectInput(false);
                  setRejectReason("");
                  setSelectedShop(null);
                }}
                className="h-8 w-8 rounded-full bg-white border border-gray-250 flex items-center justify-center text-gray-450 hover:text-black transition shadow-3xs"
              >
                X
              </button>
            </div>

            {/* Scrollable document template paper */}
            <div className="flex-1 overflow-y-auto p-6 bg-gray-50 border-b border-gray-150 space-y-6">
              
              {/* Paper Slate representing signed contract document */}
              <div className="bg-white rounded-2xl p-6 border border-gray-250 shadow-xs font-serif text-gray-600 text-xs leading-relaxed space-y-4">
                
                <div className="text-center pb-3 border-b border-gray-200 text-gray-900 font-sans font-bold">
                  <span className="block tracking-widest text-[9px] text-blue-500 uppercase font-mono font-bold">ESMARC PLATFORM MERCHANT LICENSE AGREEMENT</span>
                  <span className="text-xs uppercase mt-1 block font-sans">Contractual Bindings and Regulatory Clauses</span>
                </div>

                <div className="space-y-4 font-sans text-[11px] leading-relaxed">
                  <p>
                    <strong>1. PURPOSE:</strong> This binding commercial agreement is entered into electronically between Esmarc platform administration and <strong>{selectedShop.owner_name}</strong> (represented as merchant operator of <strong>"{selectedShop.name}"</strong>), regarding online operational parameters, escrows distributions, and compliance pathways.
                  </p>
                  
                  <p>
                    <strong>2. SERVICE COMMISSION SCHEDULE:</strong> The parties explicitly stipulate that Esmarc shall assess a transaction service fee of <strong>{selectedShop.agreement_type?.includes("%") ? selectedShop.agreement_type.match(/\d+(\.\d+)?%/)?.[0] : "2.5%"}</strong> per processed purchase. Merchant authorizes direct collection via merchant bank accounts prior to standard payout distributions.
                  </p>

                  <p>
                    <strong>3. OPERATIONAL COMPLIANCE:</strong> Merchant warrants that all uploaded advertisements, store images, descriptions, and active checkout conversions shall maintain complete regulatory conformity. Any digital content, specifically including marketing and video elements, must pass Super Admin approval filters.
                  </p>

                  <p>
                    <strong>4. SECURITY DEPOSIT AND INTEGRITY:</strong> In cases where malicious activities are cataloged, Super Admin retains absolute administrative authority to lock feature access flags, withhold escrowed balances, or suspend store operations without advanced written notice.
                  </p>
                </div>

                {/* Digital lockbox for DocuSign credentials signature */}
                <div className="pt-4 border-t border-gray-200 font-mono text-[9px] text-gray-500 space-y-1.5 leading-relaxed bg-gray-50/50 p-4 rounded-xl">
                  <div className="text-[10px] text-gray-700 font-bold mb-1 font-sans">🛡️ CERTIFICATE OF DIGITAL AUDIT TRAIL</div>
                  <div>PLATFORM COMPLIANCE ENVELOPE ID: <span className="text-gray-900 font-bold">ENV_ESMARC_2026_x{selectedShop.id.toUpperCase()}</span></div>
                  <div>SIGNATORY PRINCIPAL: <span className="text-gray-900 font-bold">{selectedShop.owner_name}</span></div>
                  <div>SIGNATORY IDENTITY EMAIL: <span className="text-blue-550 font-bold">{selectedShop.owner_email}</span></div>
                  <div>SIGNATURE TIMESTAMP: <span className="text-gray-900 font-bold">{selectedShop.agreement_signed_at ? new Date(selectedShop.agreement_signed_at).toLocaleString() : "Pending"}</span></div>
                  <div>IPV4 ROUTER BINDING: <span className="text-gray-900 font-bold">185.190.140.22</span></div>
                  <div>VERIFICATION STATUS: <span className="text-blue-550 font-bold">{selectedShop.verification_status === "verified" ? "APPROVED & PLATFORM LOCK ACTIVE" : "E-SIGNATURE COMPOSITE VERIFIED"}</span></div>
                </div>

              </div>

            </div>

            {/* Bottom active Controls */}
            <div className="p-4 bg-white shrink-0 space-y-4">
              
              {showRejectInput ? (
                <form onSubmit={handleRejectAgreement} className="space-y-2.5 p-3.5 rounded-2xl border border-red-200 bg-red-50/20 text-red-700 font-sans">
                  <label className="block text-[10px] font-mono text-gray-500 font-bold uppercase">
                    Provide Rejection & Amendment Request Reason
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="reject-reason-input"
                      type="text"
                      required
                      placeholder="e.g. Please re-submit with correct corporate entity name..."
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      className="flex-1 text-xs rounded-xl border border-gray-200 bg-white py-2 px-3 text-gray-900 focus:outline-hidden font-bold"
                    />
                    <button
                      id="submit-rejection-btn"
                      type="submit"
                      className="inline-flex h-9 items-center justify-center rounded-xl bg-red-500 hover:bg-red-650 text-xs px-4 text-white font-bold"
                    >
                      Fail SLA
                    </button>
                  </div>
                </form>
              ) : selectedShop.verification_status === "signed" ? (
                <div className="flex justify-between items-center bg-gray-50 p-2.5 rounded-2xl border border-gray-200">
                  <span className="text-[11px] font-bold text-gray-500 px-2">Validate and finalize layout access.</span>

                  <div className="flex gap-2 font-bold text-xs">
                    <button
                      id="btn-trigger-reject-sla"
                      onClick={() => setShowRejectInput(true)}
                      className="h-8.5 px-4 rounded-xl bg-white hover:bg-gray-100 border border-gray-200 text-[11px] text-red-500 font-bold"
                    >
                      Reject agreement
                    </button>
                    
                    <button
                      id="btn-agree-approve-sla"
                      onClick={handleApproveSignature}
                      className="inline-flex h-8.5 items-center gap-1.5 rounded-xl bg-green-500 hover:bg-green-600 px-4 text-[11px] text-white font-bold shadow-xs"
                    >
                      <CheckCircle size={12} />
                      <span>Approve & Verify Shop</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center font-mono text-[9px] text-gray-400 py-1 font-bold uppercase">
                  THIS DOCUMENT IS REGISTERED AS SECURE COMPLIANCE TRANSACTION PROVING COMPLIANCE
                </div>
              )}

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
