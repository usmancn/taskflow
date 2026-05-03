"use client";
import { useState, useEffect } from "react";
import { Trash2, Calendar, Tag, AlignLeft, X, Plus, Copy, CheckSquare, Square, Check } from "lucide-react";
import { Card, CardLabel, ChecklistItem } from "@/lib/types";
import { useBoardStore } from "@/store/boardStore";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { LABEL_CONFIG } from "@/lib/utils";
import { v4 as uuid } from "uuid";

interface CardModalProps {
  card?: Card | null;
  columnId?: string;
  boardId?: string;
  isOpen: boolean;
  onClose: () => void;
}

export function CardModal({ card, columnId, boardId, isOpen, onClose }: CardModalProps) {
  const { updateCard, deleteCard, addCard, duplicateCard } = useBoardStore();
  const isCreateMode = !card && !!columnId;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [label, setLabel] = useState<CardLabel>("none");
  const [dueDate, setDueDate] = useState("");
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  const [newCheckItem, setNewCheckItem] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (card) {
      setTitle(card.title);
      setDescription(card.description ?? "");
      setLabel(card.label);
      setDueDate(card.dueDate ?? "");
      setChecklist(card.checklist ? [...card.checklist] : []);
    } else {
      setTitle(""); setDescription(""); setLabel("none"); setDueDate(""); setChecklist([]);
    }
    setConfirmDelete(false);
    setNewCheckItem("");
  }, [isOpen, card?.id]);

  const handleSave = () => {
    if (!title.trim()) return;
    if (isCreateMode) {
      addCard(columnId!, boardId!, title.trim(), { description: description.trim() || undefined, label, dueDate: dueDate || undefined, checklist: checklist.length > 0 ? checklist : undefined });
    } else if (card) {
      updateCard(card.id, { title: title.trim(), description: description.trim() || undefined, label, dueDate: dueDate || undefined, checklist: checklist.length > 0 ? checklist : undefined });
    }
    onClose();
  };

  const addCheckItem = () => {
    if (!newCheckItem.trim()) return;
    setChecklist([...checklist, { id: uuid(), text: newCheckItem.trim(), done: false }]);
    setNewCheckItem("");
  };

  const toggleCheckItem = (id: string) => {
    setChecklist(checklist.map((item) => item.id === id ? { ...item, done: !item.done } : item));
  };

  const removeCheckItem = (id: string) => {
    setChecklist(checklist.filter((item) => item.id !== id));
  };

  const doneCount = checklist.filter((i) => i.done).length;
  const progress = checklist.length > 0 ? Math.round((doneCount / checklist.length) * 100) : 0;

  const inputClass = "w-full bg-slate-900 border border-slate-700 text-white placeholder:text-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all";

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isCreateMode ? "Yeni Kart Oluştur" : "Kart Detayı"}>
      <div className="space-y-5 relative">
        {/* Title */}
        <div>
          <label className="text-xs text-slate-400 mb-1.5 flex items-center gap-1.5 font-medium"><AlignLeft size={12} /> Başlık *</label>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSave()} className={inputClass} placeholder="Kart başlığı girin..." autoFocus />
        </div>

        {/* Description */}
        <div>
          <label className="text-xs text-slate-400 mb-1.5 flex items-center gap-1.5 font-medium"><AlignLeft size={12} /> Açıklama</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="Detayları buraya yaz..." className={`${inputClass} resize-none`} />
        </div>

        {/* Label */}
        <div>
          <label className="text-xs text-slate-400 mb-2 flex items-center gap-1.5 font-medium"><Tag size={12} /> Etiket</label>
          <div className="flex flex-wrap gap-2">
            {(Object.entries(LABEL_CONFIG) as [CardLabel, typeof LABEL_CONFIG[string]][]).map(([key, cfg]) => (
              <button key={key} type="button" onClick={() => setLabel(key)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${label === key ? `${cfg.bg} ${cfg.color} border-current ring-2 ring-offset-1 ring-offset-slate-800 ring-current` : "border-slate-700 text-slate-400 hover:border-slate-500"}`}>
                {cfg.label}
              </button>
            ))}
          </div>
        </div>

        {/* Due Date */}
        <div>
          <label className="text-xs text-slate-400 mb-1.5 flex items-center gap-1.5 font-medium"><Calendar size={12} /> Son Tarih</label>
          <div className="flex gap-2">
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={`${inputClass} flex-1 [color-scheme:dark]`} />
            {dueDate && <button type="button" onClick={() => setDueDate("")} className="p-3 rounded-xl bg-slate-900 border border-slate-700 text-slate-400 hover:text-rose-400 transition-colors"><X size={15} /></button>}
          </div>
        </div>

        {/* Checklist */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs text-slate-400 flex items-center gap-1.5 font-medium">
              <CheckSquare size={12} /> Yapılacaklar
              {checklist.length > 0 && <span className="text-slate-600 ml-1">({doneCount}/{checklist.length})</span>}
            </label>
          </div>

          {checklist.length > 0 && (
            <>
              {/* Progress bar */}
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs text-slate-500 tabular-nums w-8">{progress}%</span>
                <div className="flex-1 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
                </div>
              </div>

              {/* Items */}
              <div className="space-y-1.5 mb-3">
                {checklist.map((item) => (
                  <div key={item.id} className="flex items-center gap-2 group">
                    <button onClick={() => toggleCheckItem(item.id)} className="flex-shrink-0 text-slate-500 hover:text-emerald-400 transition-colors">
                      {item.done ? <CheckSquare size={15} className="text-emerald-400" /> : <Square size={15} />}
                    </button>
                    <span className={`flex-1 text-sm ${item.done ? "line-through text-slate-500" : "text-slate-300"}`}>{item.text}</span>
                    <button onClick={() => removeCheckItem(item.id)} className="opacity-0 group-hover:opacity-100 text-slate-600 hover:text-rose-400 transition-all">
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Add item input */}
          <div className="flex gap-2">
            <input
              type="text" value={newCheckItem} onChange={(e) => setNewCheckItem(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addCheckItem(); } }}
              placeholder="Yeni madde ekle..."
              className="flex-1 bg-slate-900 border border-slate-700 text-white placeholder:text-slate-600 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-violet-500"
            />
            <button onClick={addCheckItem} disabled={!newCheckItem.trim()} className="p-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-400 hover:text-white hover:bg-slate-700 disabled:opacity-30 transition-all">
              <Plus size={14} />
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-2 border-t border-slate-700 flex-wrap">
          {!isCreateMode && (
            <>
              <Button variant="danger" size="sm" onClick={() => setConfirmDelete(true)}>
                <Trash2 size={13} /> Sil
              </Button>
              <Button variant="ghost" size="sm" onClick={() => { duplicateCard(card!.id); onClose(); }}>
                <Copy size={13} /> Kopyala
              </Button>
            </>
          )}
          <div className="flex-1" />
          <Button variant="outline" onClick={onClose}>İptal</Button>
          <Button onClick={handleSave} disabled={!title.trim()}>
            {isCreateMode ? <><Plus size={14} /> Oluştur</> : <><Check size={14} /> Kaydet</>}
          </Button>
        </div>

        {/* Delete confirm overlay */}
        {confirmDelete && (
          <div className="absolute inset-0 -m-6 bg-slate-800/95 rounded-2xl flex flex-col items-center justify-center gap-4 p-6 z-10">
            <p className="text-white font-semibold text-center">Bu kartı silmek istiyor musunuz?</p>
            <p className="text-slate-400 text-sm text-center">Bu işlem geri alınamaz.</p>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setConfirmDelete(false)}>Vazgeç</Button>
              <Button variant="danger" onClick={() => { deleteCard(card!.id); onClose(); }}><Trash2 size={14} /> Evet, Sil</Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
