import React, { useState } from "react";
import {
  Video as VideoIcon,
  CheckCircle,
  XCircle,
  ExternalLink,
  Tv,
  Calendar,
  User,
  Store,
  Eye,
  Check,
  X,
  Play
} from "lucide-react";
import { Video } from "../types";

interface VideosProps {
  videos: Video[];
  onUpdateStatus: (videoId: string, status: "approved" | "rejected") => Promise<void>;
}

export default function Videos({ videos, onUpdateStatus }: VideosProps) {
  // Navigation for active status filtering inside Approvals
  const [activeFilter, setActiveFilter] = useState<"pending" | "approved" | "rejected">("pending");
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  
  // Batch Actions State
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [batchActionStatus, setBatchActionStatus] = useState<string | null>(null);

  // Filter videos according to state selection
  const filteredVideos = videos.filter((v) => v.status === activeFilter);

  // Helper: Extract YouTube ID
  const parseYouTubeId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return match && match[2].length === 11 ? match[2] : null;
  };

  // Helper: Generate Thumbnail URL
  const getThumbnailURL = (url: string) => {
    const ytId = parseYouTubeId(url);
    if (ytId) {
      return `https://img.youtube.com/vi/${ytId}/mqdefault.jpg`;
    }
    return "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=300&h=180&fit=crop&q=80";
  };

  // Batch Select toggles
  const handleToggleSelectAll = () => {
    if (selectedIds.length === filteredVideos.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredVideos.map((v) => v.id));
    }
  };

  const handleToggleSelectOne = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  // Execute Batch Approvals sequential
  const handleBatchAction = async (status: "approved" | "rejected") => {
    if (selectedIds.length === 0) return;
    setBatchActionStatus(status === "approved" ? "Approving..." : "Rejecting...");
    
    try {
      for (const id of selectedIds) {
        await onUpdateStatus(id, status);
      }
      setSelectedIds([]);
      setBatchActionStatus(`Successfully ${status} selected videos!`);
      setTimeout(() => setBatchActionStatus(null), 3500);
    } catch (err) {
      console.error(err);
      setBatchActionStatus("Batch operational action failed.");
      setTimeout(() => setBatchActionStatus(null), 3500);
    }
  };

  // Immediate Single Action Button
  const handleSingleActionStatus = async (videoId: string, status: "approved" | "rejected") => {
    try {
      await onUpdateStatus(videoId, status);
      if (selectedVideo && selectedVideo.id === videoId) {
        setSelectedVideo(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 font-sans">
      
      {/* Tab controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 pb-2">
        <div className="flex items-center gap-7">
          <button
            id="tab-videos-pending"
            onClick={() => {
              setActiveFilter("pending");
              setSelectedIds([]);
            }}
            className={`relative pb-3 text-sm font-bold transition flex items-center ${
              activeFilter === "pending" ? "text-blue-500 font-extrabold" : "text-gray-450 hover:text-black"
            }`}
          >
            <span>Pending Audits</span>
            {videos.filter((v) => v.status === "pending").length > 0 && (
              <span className="ml-2 rounded-full bg-red-500 font-bold px-1.5 py-0.5 text-[10px] text-white shadow-3xs">
                {videos.filter((v) => v.status === "pending").length}
              </span>
            )}
            {activeFilter === "pending" && (
              <div className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-blue-500" />
            )}
          </button>

          <button
            id="tab-videos-approved"
            onClick={() => {
              setActiveFilter("approved");
              setSelectedIds([]);
            }}
            className={`relative pb-3 text-sm font-bold transition flex items-center ${
              activeFilter === "approved" ? "text-blue-500 font-extrabold" : "text-gray-450 hover:text-black"
            }`}
          >
            <span className="flex items-center gap-1.5">
              <span>Approved Feed</span>
              <span className="text-[10px] bg-gray-50 border border-gray-200 px-1.5 py-0.5 rounded-md font-mono text-gray-500">
                {videos.filter((v) => v.status === "approved").length}
              </span>
            </span>
            {activeFilter === "approved" && (
              <div className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-blue-500" />
            )}
          </button>

          <button
            id="tab-videos-rejected"
            onClick={() => {
              setActiveFilter("rejected");
              setSelectedIds([]);
            }}
            className={`relative pb-3 text-sm font-bold transition flex items-center ${
              activeFilter === "rejected" ? "text-blue-500 font-extrabold" : "text-gray-450 hover:text-black"
            }`}
          >
            <span className="flex items-center gap-1.5">
              <span>Rejected Archive</span>
              <span className="text-[10px] bg-gray-50 border border-gray-200 px-1.5 py-0.5 rounded-md font-mono text-gray-500">
                {videos.filter((v) => v.status === "rejected").length}
              </span>
            </span>
            {activeFilter === "rejected" && (
              <div className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-blue-500" />
            )}
          </button>
        </div>

        {/* Batch actions bar for pending status */}
        {activeFilter === "pending" && filteredVideos.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-mono text-gray-400 font-bold uppercase tracking-wider mr-2">
              {selectedIds.length} select(s)
            </span>
            <button
              id="batch-approve-btn"
              disabled={selectedIds.length === 0 || batchActionStatus !== null}
              onClick={() => handleBatchAction("approved")}
              className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-green-500 hover:bg-green-600 px-3.5 text-xs text-white font-bold disabled:opacity-40 disabled:cursor-not-allowed transition shadow-2xs"
            >
              <Check size={12} />
              <span>Approve Selected</span>
            </button>
            <button
              id="batch-refuse-btn"
              disabled={selectedIds.length === 0 || batchActionStatus !== null}
              onClick={() => handleBatchAction("rejected")}
              className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-red-500 hover:bg-red-650 px-3.5 text-xs text-white font-bold disabled:opacity-40 disabled:cursor-not-allowed transition shadow-2xs"
            >
              <X size={12} />
              <span>Refuse Selected</span>
            </button>
          </div>
        )}
      </div>

      {batchActionStatus && (
        <div className="rounded-xl bg-blue-50 border border-blue-200 px-4 py-3 text-xs text-blue-700 font-bold">
          {batchActionStatus}
        </div>
      )}

      {/* Videos Layout Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filteredVideos.map((vid) => {
          const ytId = parseYouTubeId(vid.url);
          const hasEmbed = ytId !== null;
          return (
            <div
              id={`video-card-${vid.id}`}
              key={vid.id}
              className="group flex flex-col rounded-2xl border border-gray-200 bg-white overflow-hidden shadow-2xs hover:border-gray-300 hover:shadow-xs transition-all duration-205"
            >
              {/* Media Thumbnail Container */}
              <div className="relative aspect-video w-full bg-gray-900 overflow-hidden border-b border-gray-150">
                <img
                  src={getThumbnailURL(vid.url)}
                  alt={vid.title}
                  className="h-full w-full object-cover transition-transform duration-350 group-hover:scale-102"
                  referrerPolicy="no-referrer"
                />
                
                {/* Embed helper overlay watermark */}
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center p-3">
                  <button
                    id={`btn-play-trigger-${vid.id}`}
                    onClick={() => setSelectedVideo(vid)}
                    className="h-10 w-10 rounded-full bg-blue-500/90 text-white flex items-center justify-center border-none shadow-lg group-hover:scale-110 transition shrink-0"
                  >
                    <Play size={16} fill="currentColor" className="ml-0.5" />
                  </button>
                </div>

                <span className="absolute bottom-2.5 right-2 rounded bg-white/95 px-2 py-0.5 font-mono text-[9px] font-bold text-gray-700 border border-gray-200">
                  {hasEmbed ? "YouTube Video" : "TikTok Video"}
                </span>

                {/* Batch Action Checkbox overlay */}
                {activeFilter === "pending" && (
                  <div className="absolute top-3 left-3">
                    <input
                      id={`cb-video-${vid.id}`}
                      type="checkbox"
                      checked={selectedIds.includes(vid.id)}
                      onChange={() => handleToggleSelectOne(vid.id)}
                      className="h-4.5 w-4.5 rounded border-gray-300 bg-white text-blue-500 focus:ring-0 shadow-sm"
                    />
                  </div>
                )}
              </div>

              {/* Title descriptions */}
              <div className="flex-1 p-4.5 flex flex-col justify-between space-y-3 font-semibold">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[10px] text-blue-500 font-bold uppercase tracking-wider font-mono">
                    <Store size={11} />
                    <span className="truncate">{vid.shop_name}</span>
                  </div>
                  <h4 className="text-xs font-bold text-gray-900 line-clamp-1">{vid.title}</h4>
                  <p className="text-[10px] text-gray-400 font-mono flex items-center gap-1">
                    <Calendar size={10} />
                    <span>Submitted: {new Date(vid.created_at).toLocaleDateString()}</span>
                  </p>
                </div>

                {/* Controls footer */}
                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                  <button
                    id={`btn-inspect-vid-${vid.id}`}
                    onClick={() => setSelectedVideo(vid)}
                    className="inline-flex h-7.5 items-center justify-center gap-1 rounded-lg bg-gray-50 border border-gray-200 px-3 hover:bg-gray-100 text-[11px] text-gray-700 font-bold transition"
                  >
                    <Eye size={11} />
                    <span>Expand</span>
                  </button>

                  {activeFilter === "pending" ? (
                    <div className="flex gap-1.5">
                      <button
                        id={`btn-approve-single-${vid.id}`}
                        onClick={() => handleSingleActionStatus(vid.id, "approved")}
                        className="h-7.5 w-7.5 rounded-xl bg-green-50 hover:bg-green-100 border border-green-200 text-green-700 flex items-center justify-center transition"
                        title="Approve immediately"
                      >
                        <Check size={13} className="font-extrabold" />
                      </button>
                      <button
                        id={`btn-reject-single-${vid.id}`}
                        onClick={() => handleSingleActionStatus(vid.id, "rejected")}
                        className="h-7.5 w-7.5 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 flex items-center justify-center transition"
                        title="Reject video files"
                      >
                        <X size={13} className="font-extrabold" />
                      </button>
                    </div>
                  ) : (
                    <span className={`text-[10px] uppercase font-mono tracking-wider font-bold px-2 py-0.5 rounded-md ${
                      activeFilter === "approved" ? "text-green-700 bg-green-50 border border-green-200" : "text-red-700 bg-red-50 border border-red-200"
                    }`}>
                      {vid.status}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {filteredVideos.length === 0 && (
          <div className="sm:col-span-2 lg:col-span-3 py-16 text-center border border-dashed border-gray-200 rounded-2xl bg-white shadow-3xs">
            <VideoIcon size={32} className="mx-auto text-gray-300 mb-3" />
            <h4 className="text-gray-900 text-xs font-extrabold">No Videos Available</h4>
            <p className="text-[11px] text-gray-500 max-w-sm mx-auto mt-1 leading-normal font-semibold">
              There are no videos currently categorized as <strong>{activeFilter}</strong> across any index stores in our compliance roster.
            </p>
          </div>
        )}
      </div>

      {/* Select All Toggle Bar */}
      {activeFilter === "pending" && filteredVideos.length > 1 && (
        <div className="flex items-center justify-between rounded-xl bg-gray-50 p-3 border border-gray-200 shadow-3xs">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              id="cb-toggle-all"
              type="checkbox"
              checked={selectedIds.length === filteredVideos.length}
              onChange={handleToggleSelectAll}
              className="h-4.5 w-4.5 rounded border-gray-350 bg-white text-blue-500 focus:ring-0"
            />
            <span className="text-xs text-gray-600 font-bold select-none">
              Check / Uncheck All Pending Items (Total {filteredVideos.length})
            </span>
          </label>
        </div>
      )}

      {/* EXPAND VIDEO DETAILS MODAL */}
      {selectedVideo && (
        <div
          id="video-modal-viewport"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-fade-in overflow-y-auto"
        >
          <div className="relative w-full max-w-2xl rounded-3xl border border-gray-200 bg-white shadow-2xl overflow-hidden flex flex-col text-gray-800">
            
            {/* Embed or Player Section */}
            <div className="relative aspect-video w-full bg-black border-b border-gray-200 flex flex-col items-center justify-center">
              {parseYouTubeId(selectedVideo.url) ? (
                <iframe
                  id="yt-iframe-player"
                  className="w-full h-full"
                  src={`https://www.youtube.com/embed/${parseYouTubeId(selectedVideo.url)}?autoplay=1`}
                  title="YouTube video player"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : (
                <div className="p-6 text-center text-gray-500 space-y-3 font-semibold bg-gray-50 w-full h-full flex flex-col items-center justify-center">
                  <Tv size={36} className="mx-auto text-gray-400" />
                  <p className="text-xs text-gray-800">Preview is optimized for standard YouTube links.</p>
                  <a
                    id="ext-video-link-anchor"
                    href={selectedVideo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-blue-500 bg-white border border-gray-200 px-4 py-2.5 rounded-xl hover:bg-gray-100 transition shadow-2xs font-bold"
                  >
                    <span>Launch Source External Link</span>
                    <ExternalLink size={11} />
                  </a>
                </div>
              )}

              <button
                id="close-video-modal-btn"
                onClick={() => setSelectedVideo(null)}
                className="absolute top-4 right-4 h-8 w-8 rounded-full bg-white/90 hover:bg-white text-gray-600 hover:text-black flex items-center justify-center border border-gray-200 transition z-10 shadow-sm"
              >
                X
              </button>
            </div>

            {/* Core details body */}
            <div className="p-6 space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-blue-500 uppercase tracking-wider">
                    <Store size={10} />
                    <span>{selectedVideo.shop_name}</span>
                  </div>
                  <h3 className="text-sm font-extrabold text-gray-950">{selectedVideo.title}</h3>
                </div>
                <div className="text-right shrink-0">
                  <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                    selectedVideo.status === "pending"
                      ? "bg-orange-50 text-orange-655 border-orange-200"
                      : selectedVideo.status === "approved"
                      ? "bg-green-50 text-green-700 border-green-200"
                      : "bg-red-50 text-red-700 border-red-200"
                  }`}>
                    {selectedVideo.status}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pb-4 border-b border-gray-150 text-xs text-gray-600 font-semibold">
                <div className="flex items-center gap-2 bg-gray-50 p-2.5 rounded-xl border border-gray-200">
                  <User size={14} className="text-gray-400" />
                  <div>
                    <span className="block text-[9px] uppercase tracking-wider font-mono text-gray-450 font-bold">Submitted By</span>
                    <span className="font-extrabold text-gray-900">{selectedVideo.owner_name}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 bg-gray-50 p-2.5 rounded-xl border border-gray-200">
                  <Calendar size={14} className="text-gray-400" />
                  <div>
                    <span className="block text-[9px] uppercase tracking-wider font-mono text-gray-450 font-bold">Audit Created</span>
                    <span className="font-extrabold text-gray-900">
                      {new Date(selectedVideo.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Direct status buttons inside expand detail */}
              {selectedVideo.status === "pending" && (
                <div className="flex gap-3">
                  <button
                    id="detail-modal-approve-btn"
                    onClick={async () => {
                      await handleSingleActionStatus(selectedVideo.id, "approved");
                    }}
                    className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-green-500 hover:bg-green-600 text-xs text-white font-bold py-2.5 transition shadow-xs"
                  >
                    <span>Approve to Storefront</span>
                  </button>
                  <button
                    id="detail-modal-refuse-btn"
                    onClick={async () => {
                      await handleSingleActionStatus(selectedVideo.id, "rejected");
                    }}
                    className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-red-500 hover:bg-red-600 text-xs text-white font-bold py-2.5 transition border-none shadow-xs"
                  >
                    <span>Reject Media</span>
                  </button>
                </div>
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
