import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  MessageSquare,
  Search,
  Send,
  Check,
  CheckCheck,
  ArrowLeft,
  Inbox
} from "lucide-react";
import { Message, Shop } from "../types";

interface MessagingProps {
  messages: Message[];
  shops: Shop[];
  onSendMessage: (recipientId: string, messageText: string) => Promise<void>;
  selectedRecipientIdFromGlobal: string | null;
  clearGlobalRecipientId: () => void;
}

export default function Messaging({
  messages,
  shops,
  onSendMessage,
  selectedRecipientIdFromGlobal,
  clearGlobalRecipientId
}: MessagingProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRecipientId, setSelectedRecipientId] = useState<string | null>(null);
  const [inputMessage, setInputMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Map shop details to message threads
  // Group messages by participants (where one participant is 'superadmin' and the other is a unique recipient_id/owner_id)
  const conversationList = useMemo(() => {
    const grouped: Record<string, { lastMessage: Message; unreadCount: number }> = {};
    
    messages.forEach((msg) => {
      const otherParty = msg.sender_id === "superadmin" ? msg.recipient_id : msg.sender_id;
      if (!otherParty) return;

      // Unread accumulator if sent by owner to admin and not read yet
      const isUnread = msg.sender_id !== "superadmin" && !msg.read;

      if (!grouped[otherParty]) {
        grouped[otherParty] = { lastMessage: msg, unreadCount: isUnread ? 1 : 0 };
      } else {
        // Find most recent
        if (new Date(msg.created_at) > new Date(grouped[otherParty].lastMessage.created_at)) {
          grouped[otherParty].lastMessage = msg;
        }
        if (isUnread) {
          grouped[otherParty].unreadCount += 1;
        }
      }
    });

    // Merge with actual shop info
    return Object.entries(grouped).map(([recipientId, data]) => {
      const associatedShop = shops.find(s => s.owner_id === recipientId || s.id === recipientId);
      return {
        recipientId,
        lastMessage: data.lastMessage,
        unreadCount: data.unreadCount,
        shopName: associatedShop ? associatedShop.name : "Unknown Shop ID",
        ownerName: associatedShop ? associatedShop.owner_name : "General Merchant",
        logoUrl: associatedShop ? associatedShop.logo_url : "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&h=80&fit=crop&q=80"
      };
    }).filter(c => {
      if (!searchTerm.trim()) return true;
      const search = searchTerm.toLowerCase();
      return (
        c.shopName.toLowerCase().includes(search) ||
        c.ownerName.toLowerCase().includes(search)
      );
    }).sort((a, b) => new Date(b.lastMessage.created_at).getTime() - new Date(a.lastMessage.created_at).getTime());

  }, [messages, shops, searchTerm]);

  // Set selected recipient from active conversation triggers (or default to first)
  useEffect(() => {
    if (selectedRecipientIdFromGlobal) {
      setSelectedRecipientId(selectedRecipientIdFromGlobal);
    } else if (!selectedRecipientId && conversationList.length > 0) {
      setSelectedRecipientId(conversationList[0].recipientId);
    }
  }, [selectedRecipientIdFromGlobal, conversationList, selectedRecipientId]);

  // Auto Scroll Chat
  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, selectedRecipientId]);

  // Retrieve current active thread messages
  const activeThreadMessages = useMemo(() => {
    if (!selectedRecipientId) return [];
    return messages.filter(
      (m) =>
        (m.sender_id === "superadmin" && m.recipient_id === selectedRecipientId) ||
        (m.sender_id === selectedRecipientId && m.recipient_id === "superadmin")
    ).sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  }, [messages, selectedRecipientId]);

  // Find info about current recipient
  const activeRecipientInfo = useMemo(() => {
    if (!selectedRecipientId) return null;
    const shop = shops.find(s => s.owner_id === selectedRecipientId || s.id === selectedRecipientId);
    return {
      recipientId: selectedRecipientId,
      shopName: shop ? shop.name : "General Merchant",
      ownerName: shop ? shop.owner_name : "Shop Owner",
      logoUrl: shop ? shop.logo_url : "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&h=80&fit=crop&q=80",
      is_active: shop ? shop.is_active : false
    };
  }, [selectedRecipientId, shops]);

  // Handle Dispatch Messages
  const handleSendMessageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRecipientId || !inputMessage.trim() || isSending) return;

    setIsSending(true);
    try {
      await onSendMessage(selectedRecipientId, inputMessage.trim());
      setInputMessage("");
    } catch (err) {
      console.error(err);
    } finally {
      setIsSending(false);
    }
  };

  const handleCloseThread = () => {
    setSelectedRecipientId(null);
    clearGlobalRecipientId();
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white overflow-hidden flex h-[680px] font-sans shadow-xs text-gray-800">
      
      {/* LEFT COLUMN: Conversation Directory */}
      <div className={`w-full md:w-80 border-r border-gray-200 flex flex-col bg-gray-50/50 shrink-0 ${
        selectedRecipientId ? "hidden md:flex" : "flex"
      }`}>
        <div className="p-4 border-b border-gray-150">
          <h3 className="text-xs font-extrabold text-gray-950 uppercase tracking-wider font-mono">Merchant Inbox</h3>
          <p className="text-[10px] text-gray-500 mt-0.5 leading-none font-semibold">Two-way messaging with registered sellers</p>
          
          <div className="relative mt-3">
            <input
              id="message-search"
              type="text"
              placeholder="Search by owner name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full text-xs rounded-xl border border-gray-250 bg-white py-2 pl-8.5 pr-3 text-gray-950 placeholder-gray-400 focus:outline-hidden focus:border-blue-500 font-semibold shadow-3xs"
            />
            <Search size={13} className="absolute left-3 top-2.5 text-gray-400" />
          </div>
        </div>

        {/* Conversation List Scrolling container */}
        <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
          {conversationList.map((convo) => {
            const isSelected = convo.recipientId === selectedRecipientId;
            return (
              <div
                id={`convo-row-${convo.recipientId}`}
                key={convo.recipientId}
                onClick={() => {
                  setSelectedRecipientId(convo.recipientId);
                  clearGlobalRecipientId();
                }}
                className={`p-4 flex gap-3 cursor-pointer select-none transition border-l-3 ${
                  isSelected
                    ? "bg-blue-50/60 border-blue-500"
                    : "border-transparent hover:bg-gray-100/40"
                }`}
              >
                <div className="relative shrink-0">
                  <div className="h-10 w-10 overflow-hidden rounded-full border border-gray-200 bg-white">
                    <img
                      src={convo.logoUrl}
                      alt={convo.shopName}
                      className="h-full w-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  {convo.unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white shadow-3xs">
                      {convo.unreadCount}
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline mb-1">
                    <h4 className="truncate text-xs font-extrabold text-gray-900 leading-none">
                      {convo.ownerName}
                    </h4>
                    <span className="text-[9px] text-gray-400 font-bold font-mono">
                      {new Date(convo.lastMessage.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  
                  <p className="truncate text-[10px] text-blue-500 font-bold">
                    {convo.shopName}
                  </p>
                  
                  <p className="truncate text-[11px] text-gray-450 mt-1 lines-clamp-1 leading-normal font-semibold">
                    {convo.lastMessage.sender_id === "superadmin" ? (
                      <span className="text-gray-400 mr-1 font-bold">You:</span>
                    ) : null}
                    {convo.lastMessage.message}
                  </p>
                </div>
              </div>
            );
          })}

          {conversationList.length === 0 && (
            <div className="py-16 text-center text-gray-400 text-xs font-semibold leading-normal">
              <Inbox size={24} className="mx-auto text-gray-300 mb-2" />
              <span>Inbox is clear. No conversations found.</span>
            </div>
          )}
        </div>
      </div>

      {/* RIGHT COLUMN: Scrolling chat feed */}
      <div className={`flex-1 flex flex-col bg-white ${
        !selectedRecipientId ? "hidden md:flex" : "flex"
      }`}>
        {activeRecipientInfo ? (
          <>
            {/* Conversations Header details */}
            <div className="px-5 py-3 border-b border-gray-200 flex items-center justify-between bg-white text-gray-950 font-bold">
              <div className="flex items-center gap-3.5">
                <button
                  id="btn-back-to-inbox"
                  onClick={handleCloseThread}
                  className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 md:hidden"
                >
                  <ArrowLeft size={16} />
                </button>

                <div className="h-9 w-9 overflow-hidden rounded-full border border-gray-200">
                  <img
                    src={activeRecipientInfo.logoUrl}
                    alt={activeRecipientInfo.shopName}
                    className="h-full w-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div>
                  <h4 className="text-xs font-extrabold text-gray-900 leading-tight">
                    {activeRecipientInfo.ownerName}
                  </h4>
                  <p className="text-[10px] text-blue-500 font-bold mt-0.5">
                    {activeRecipientInfo.shopName}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${
                  activeRecipientInfo.is_active ? "bg-green-500 animate-pulse" : "bg-gray-450"
                }`} />
                <span className="text-[9px] font-mono font-bold text-gray-400 uppercase tracking-widest">
                  {activeRecipientInfo.is_active ? "Online" : "Offline"}
                </span>
              </div>
            </div>

            {/* Bubble Thread Feed Scrolling Area */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-gray-50/30">
              {activeThreadMessages.map((msg) => {
                const isAdmin = msg.sender_id === "superadmin";
                return (
                  <div
                    id={`msg-bubble-${msg.id}`}
                    key={msg.id}
                    className={`flex ${isAdmin ? "justify-end" : "justify-start"}`}
                  >
                    <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-xs font-semibold leading-relaxed shadow-3xs ${
                      isAdmin
                        ? "bg-blue-500 text-white rounded-br-none"
                        : "bg-white border border-gray-200 text-gray-800 rounded-bl-none"
                    }`}>
                      <p className="whitespace-pre-wrap">{msg.message}</p>
                      
                      <div className={`flex items-center justify-end gap-1 mt-1 font-mono text-[9px] ${
                        isAdmin ? "text-white/70" : "text-gray-400"
                      }`}>
                        <span>
                          {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        {isAdmin && (
                          msg.read ? (
                            <CheckCheck size={11} className="text-white font-extrabold" />
                          ) : (
                            <Check size={11} className="text-white/60" />
                          )
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={chatEndRef} />
            </div>

            {/* MESSAGE SEND FORM */}
            <div className="p-4 border-t border-gray-200 bg-white">
              <form onSubmit={handleSendMessageSubmit} className="flex gap-2.5">
                <input
                  id="chat-send-input"
                  type="text"
                  required
                  placeholder={`Compose secure reply to ${activeRecipientInfo.ownerName}...`}
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  className="flex-1 text-xs rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-gray-955 placeholder-gray-405 focus:outline-hidden focus:border-blue-500 font-semibold"
                />
                <button
                  id="chat-send-btn"
                  type="submit"
                  disabled={!inputMessage.trim() || isSending}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500 hover:bg-blue-600 text-white border-none disabled:opacity-40 disabled:cursor-not-allowed transition shrink-0 shadow-xs"
                >
                  <Send size={13} className="ml-0.5" />
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-8 text-center bg-gray-50/20">
            <MessageSquare size={36} className="text-gray-300 mb-2" />
            <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wide font-mono">No Thread Selected</h4>
            <p className="text-[10px] text-gray-450 max-w-xs mt-1.5 leading-normal font-semibold">
              Select an ongoing conversation from the Merchant Directory column to review chronologies and reply.
            </p>
          </div>
        )}
      </div>

    </div>
  );
}
