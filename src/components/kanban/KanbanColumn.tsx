"use client";
import { useState, useRef, useEffect } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useDroppable } from "@dnd-kit/core";
import { Plus, GripVertical, MoreHorizontal, LayoutList } from "lucide-react";
import { Column, Card } from "@/lib/types";
import { useBoardStore } from "@/store/boardStore";
import { KanbanCard } from "./KanbanCard";
import { cn } from "@/lib/utils";

const COLUMN_COLORS = [
  { name: "Varsayılan", value: "" },
  { name: "Violet", value: "#7c3aed" },
  { name: "Blue", value: "#2563eb" },
  { name: "Teal", value: "#0d9488" },
  { name: "Rose", value: "#e11d48" },
  { name: "Amber", value: "#d97706" },
  { name: "Emerald", value: "#059669" },
];

interface KanbanColumnProps {
  column: Column;
  cards: Card[];
  onCardClick: (card: Card) => void;
  onAddCard: (columnId: string) => void;
  isOverlay?: boolean;
}

export function KanbanColumn({ column, cards, onCardClick, onAddCard, isOverlay }: KanbanColumnProps) {
  const { updateColumn, updateColumnColor, deleteColumn } = useBoardStore();
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleValue, setTitleValue] = useState(column.title);
  const [showMenu, setShowMenu] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const { attributes, listeners, setNodeRef: setSortableRef, transform, transition, isDragging } =
    useSortable({ id: column.id, data: { type: "column" } });

  const { setNodeRef: setDropRef, isOver } = useDroppable({
    id: column.id,
    data: { type: "column", columnId: column.id },
  });

  const style = { transform: CSS.Transform.toString(transform), transition };

  useEffect(() => {
    if (isEditingTitle && titleInputRef.current) {
      titleInputRef.current.focus();
      titleInputRef.current.select();
    }
  }, [isEditingTitle]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
        setShowColorPicker(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSaveTitle = () => {
    if (titleValue.trim() && titleValue !== column.title) {
      updateColumn(column.id, titleValue.trim());
    } else {
      setTitleValue(column.title);
    }
    setIsEditingTitle(false);
  };

  const sortedCards = [...cards].sort((a, b) => a.order - b.order);
  const accentColor = column.color || "#7c3aed";

  return (
    <div
      ref={setSortableRef}
      style={style}
      className={cn(
        "w-full md:flex-shrink-0 md:w-64 flex flex-col rounded-xl bg-slate-800/70 border border-slate-700/80 transition-shadow overflow-hidden",
        isDragging && "opacity-40 ring-2 ring-violet-500",
        isOverlay && "rotate-1 shadow-2xl opacity-95"
      )}
    >
      {/* Colored top border */}
      <div className="h-0.5 flex-shrink-0" style={{ backgroundColor: column.color || "transparent" }} />

      {/* Header */}
      <div className="flex items-center gap-1.5 px-2.5 pt-2 pb-1.5 flex-shrink-0">
        <button
          {...attributes}
          {...listeners}
          className="p-0.5 rounded text-slate-600 hover:text-slate-400 cursor-grab active:cursor-grabbing touch-none flex-shrink-0"
        >
          <GripVertical size={14} />
        </button>

        {isEditingTitle ? (
          <input
            ref={titleInputRef}
            value={titleValue}
            onChange={(e) => setTitleValue(e.target.value)}
            onBlur={handleSaveTitle}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSaveTitle();
              if (e.key === "Escape") { setTitleValue(column.title); setIsEditingTitle(false); }
            }}
            className="flex-1 bg-slate-700 border border-violet-500 rounded px-2 py-0.5 text-sm font-semibold text-white focus:outline-none"
          />
        ) : (
          <button
            className="flex-1 text-left text-sm font-semibold text-slate-200 hover:text-white truncate"
            onDoubleClick={() => setIsEditingTitle(true)}
            title="Çift tıkla düzenle"
          >
            {column.title}
          </button>
        )}

        <span className="text-xs text-slate-500 bg-slate-700/60 rounded-full px-1.5 py-0.5 min-w-[20px] text-center tabular-nums flex-shrink-0">
          {cards.length}
        </span>

        <div className="relative flex-shrink-0" ref={menuRef}>
          <button
            onClick={() => { setShowMenu(!showMenu); setShowColorPicker(false); }}
            className="p-0.5 rounded text-slate-500 hover:text-slate-300 hover:bg-white/10 transition-colors"
          >
            <MoreHorizontal size={14} />
          </button>

          {showMenu && (
            <div className="absolute right-0 top-7 z-30 bg-slate-900 border border-slate-700 rounded-xl shadow-xl py-1 min-w-[170px]">
              <button
                onClick={() => { setIsEditingTitle(true); setShowMenu(false); }}
                className="w-full text-left px-3 py-2 text-xs text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
              >
                Yeniden Adlandır
              </button>
              <button
                onClick={() => setShowColorPicker(!showColorPicker)}
                className="w-full text-left px-3 py-2 text-xs text-slate-300 hover:bg-slate-800 hover:text-white transition-colors flex items-center justify-between"
              >
                <span>Renk Seç</span>
                {column.color && (
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: column.color }} />
                )}
              </button>

              {showColorPicker && (
                <div className="px-3 py-2 border-t border-slate-800">
                  <div className="flex flex-wrap gap-1.5">
                    {COLUMN_COLORS.map((c) => (
                      <button
                        key={c.value}
                        onClick={() => { updateColumnColor(column.id, c.value); setShowMenu(false); setShowColorPicker(false); }}
                        className={cn(
                          "w-5 h-5 rounded-full transition-all border-2",
                          column.color === c.value ? "border-white scale-110" : "border-transparent hover:scale-110",
                          !c.value && "bg-slate-700 border-slate-600"
                        )}
                        style={c.value ? { backgroundColor: c.value } : {}}
                        title={c.name}
                      />
                    ))}
                  </div>
                </div>
              )}

              <div className="border-t border-slate-800 mt-1" />
              <button
                onClick={() => { deleteColumn(column.id); setShowMenu(false); }}
                className="w-full text-left px-3 py-2 text-xs text-rose-400 hover:bg-rose-900/30 transition-colors"
              >
                Sütunu Sil
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Cards drop zone */}
      <div
        ref={setDropRef}
        className={cn(
          "flex-1 px-2 pb-1.5 flex flex-col gap-1.5 min-h-[60px] transition-colors",
          isOver && "bg-violet-500/10"
        )}
      >
        <SortableContext items={sortedCards.map((c) => c.id)} strategy={verticalListSortingStrategy}>
          {sortedCards.map((card) => (
            <KanbanCard key={card.id} card={card} onClick={() => onCardClick(card)} />
          ))}
        </SortableContext>

        {/* Empty placeholder */}
        {sortedCards.length === 0 && !isOver && (
          <div className="flex flex-col items-center justify-center py-6 gap-2 rounded-lg border border-dashed border-slate-700/50">
            <LayoutList size={18} className="text-slate-700" />
            <p className="text-xs text-slate-600">Kart yok</p>
          </div>
        )}
        {sortedCards.length === 0 && isOver && (
          <div className="h-16 rounded-lg border-2 border-dashed border-violet-500/50 bg-violet-500/5" />
        )}
      </div>

      {/* Add card button */}
      <div className="px-2 pb-2 flex-shrink-0">
        <button
          onClick={() => onAddCard(column.id)}
          className="flex items-center gap-1.5 w-full px-2.5 py-1.5 text-xs text-slate-500 hover:text-white hover:bg-violet-600/20 border border-dashed border-slate-700 hover:border-violet-500/60 rounded-lg transition-all group"
        >
          <Plus size={13} className="group-hover:text-violet-400 transition-colors flex-shrink-0" />
          <span>Kart ekle</span>
        </button>
      </div>
    </div>
  );
}
