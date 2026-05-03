"use client";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Calendar, GripHorizontal } from "lucide-react";
import { Card } from "@/lib/types";
import { cn, LABEL_CONFIG, formatDate, isOverdue } from "@/lib/utils";

interface KanbanCardProps {
  card: Card;
  onClick: () => void;
  isOverlay?: boolean;
}

export function KanbanCard({ card, onClick, isOverlay }: KanbanCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: card.id,
    data: { type: "card", card, columnId: card.columnId },
  });

  const style = { transform: CSS.Transform.toString(transform), transition };
  const label = LABEL_CONFIG[card.label] ?? LABEL_CONFIG.none;
  const overdue = card.dueDate ? isOverdue(card.dueDate) : false;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className={cn(
        "group relative bg-slate-700/60 hover:bg-slate-700",
        "border border-slate-600/50 hover:border-slate-500",
        "rounded-xl p-3 cursor-grab active:cursor-grabbing",
        "transition-all duration-150 shadow-sm hover:shadow-md select-none",
        isDragging && "opacity-30 ring-2 ring-violet-500/50",
        isOverlay && "rotate-1 shadow-2xl opacity-95 cursor-grabbing ring-2 ring-violet-400/40"
      )}
    >
      {/* Drag hint — top-right corner, shown on hover */}
      <GripHorizontal
        size={11}
        className="absolute top-2 right-2 text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
      />

      {/* Label badge */}
      {card.label !== "none" && (
        <span
          className={cn(
            "inline-block text-[10px] font-medium px-2 py-0.5 rounded-full mb-2",
            label.bg,
            label.color
          )}
        >
          {label.label}
        </span>
      )}

      {/* Title */}
      <p className="text-sm text-slate-100 font-medium leading-snug line-clamp-3 pr-4">
        {card.title}
      </p>

      {/* Checklist progress */}
      {card.checklist && card.checklist.length > 0 && (() => {
        const done = card.checklist.filter(i => i.done).length;
        const pct = Math.round((done / card.checklist.length) * 100);
        return (
          <div className="mt-2 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-500">{done}/{card.checklist.length} tamamlandı</span>
              <span className="text-[10px] text-slate-500">{pct}%</span>
            </div>
            <div className="h-1 bg-slate-600/50 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      })()}

      {/* Due date */}
      {card.dueDate && (
        <div
          className={cn(
            "flex items-center gap-1 mt-2 text-[11px] font-medium",
            overdue ? "text-rose-400" : "text-slate-400"
          )}
        >
          <Calendar size={11} />
          <span>{formatDate(card.dueDate)}</span>
          {overdue && <span>· Süresi Geçti</span>}
        </div>
      )}
    </div>
  );
}
