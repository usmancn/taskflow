"use client";
import { X, ArrowRight, Plus, Pencil, Trash2, Clock } from "lucide-react";
import { ActivityLog } from "@/lib/types";
import { useBoardStore } from "@/store/boardStore";
import { cn } from "@/lib/utils";

interface ActivityPanelProps {
  boardId: string;
  isOpen: boolean;
  onClose: () => void;
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "az önce";
  if (mins < 60) return `${mins} dk önce`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} saat önce`;
  const days = Math.floor(hours / 24);
  return `${days} gün önce`;
}

const ACTION_CONFIG = {
  created: { icon: Plus, label: "oluşturuldu", color: "text-emerald-400" },
  moved: { icon: ArrowRight, label: "taşındı", color: "text-violet-400" },
  updated: { icon: Pencil, label: "güncellendi", color: "text-blue-400" },
  deleted: { icon: Trash2, label: "silindi", color: "text-rose-400" },
};

export function ActivityPanel({ boardId, isOpen, onClose }: ActivityPanelProps) {
  const { activities, clearActivities } = useBoardStore();
  const boardActivities = activities
    .filter((a) => a.boardId === boardId)
    .slice(0, 50);

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/30 backdrop-blur-sm"
          onClick={onClose}
        />
      )}

      {/* Slide-in panel */}
      <div
        className={cn(
          "fixed top-0 right-0 h-full w-80 z-40 bg-slate-900 border-l border-slate-700 shadow-2xl",
          "flex flex-col transition-transform duration-300 ease-out",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700 flex-shrink-0">
          <div className="flex items-center gap-2">
            <Clock size={15} className="text-violet-400" />
            <h2 className="text-sm font-semibold text-white">Aktivite Geçmişi</h2>
          </div>
          <div className="flex items-center gap-2">
            {boardActivities.length > 0 && (
              <button
                onClick={() => clearActivities(boardId)}
                className="text-xs text-slate-500 hover:text-rose-400 transition-colors"
              >
                Temizle
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1 rounded text-slate-500 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        {/* Log list */}
        <div className="flex-1 overflow-y-auto">
          {boardActivities.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-3 text-center px-6">
              <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center">
                <Clock size={20} className="text-slate-600" />
              </div>
              <p className="text-slate-500 text-sm">Henüz aktivite yok.</p>
              <p className="text-slate-600 text-xs">
                Kart ekledikçe veya taşıdıkça burada görünecek.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-800">
              {boardActivities.map((log) => {
                const cfg = ACTION_CONFIG[log.action];
                const Icon = cfg.icon;
                return (
                  <div key={log.id} className="px-4 py-3 hover:bg-slate-800/40 transition-colors">
                    <div className="flex items-start gap-3">
                      <div className={cn("mt-0.5 flex-shrink-0", cfg.color)}>
                        <Icon size={13} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-slate-200 leading-snug">
                          <span className="font-medium text-white">"{log.cardTitle}"</span>
                          {" "}{cfg.label}
                        </p>
                        {log.action === "moved" && log.fromColumnTitle && log.toColumnTitle && (
                          <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                            <span>{log.fromColumnTitle}</span>
                            <ArrowRight size={10} />
                            <span className="text-violet-400">{log.toColumnTitle}</span>
                          </p>
                        )}
                        {log.action === "created" && log.toColumnTitle && (
                          <p className="text-xs text-slate-500 mt-0.5">
                            → {log.toColumnTitle}
                          </p>
                        )}
                        <p className="text-[10px] text-slate-600 mt-1">{timeAgo(log.timestamp)}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
