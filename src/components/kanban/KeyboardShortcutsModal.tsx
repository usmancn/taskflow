"use client";
import { X } from "lucide-react";

const SHORTCUTS = [
  { key: "/", desc: "Arama kutusuna odaklan" },
  { key: "N", desc: "Yeni kart (ilk sütuna)" },
  { key: "S", desc: "Yeni sütun ekle" },
  { key: "Esc", desc: "Modalı kapat / aramayı temizle" },
  { key: "?", desc: "Bu pencereyi göster" },
];

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export function KeyboardShortcutsModal({ isOpen, onClose }: Props) {
  if (!isOpen) return null;
  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-sm p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-sm font-semibold text-white">Klavye Kısayolları</h2>
          <button
            onClick={onClose}
            className="p-1 rounded text-slate-500 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X size={15} />
          </button>
        </div>
        <div className="space-y-3">
          {SHORTCUTS.map((s) => (
            <div key={s.key} className="flex items-center justify-between">
              <span className="text-sm text-slate-400">{s.desc}</span>
              <kbd className="bg-slate-800 border border-slate-600 text-slate-300 text-xs px-2.5 py-1 rounded-lg font-mono">
                {s.key}
              </kbd>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-600 mt-5 border-t border-slate-800 pt-4">
          Kısayollar yalnızca board ekranında çalışır.
        </p>
      </div>
    </div>
  );
}
