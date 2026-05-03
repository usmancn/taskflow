"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { Card, Column } from "@/lib/types";
import { LABEL_CONFIG } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface CalendarViewProps {
  cards: Card[];
  columns: Column[];
  onCardClick: (card: Card) => void;
}

const MONTH_NAMES = [
  "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
  "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık",
];
const DAY_NAMES = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];

export function CalendarView({ cards, columns, onCardClick }: CalendarViewProps) {
  const [current, setCurrent] = useState(new Date());
  const year = current.getFullYear();
  const month = current.getMonth();

  const firstDow = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();

  // Build grid: nulls for padding + day numbers
  const cells: (number | null)[] = [
    ...Array(firstDow).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const cardsThisMonth = cards.filter((c) => {
    if (!c.dueDate) return false;
    const d = new Date(c.dueDate);
    return d.getFullYear() === year && d.getMonth() === month;
  });

  const cardsForDay = (day: number) =>
    cardsThisMonth.filter((c) => new Date(c.dueDate!).getDate() === day);

  const prev = () => setCurrent(new Date(year, month - 1, 1));
  const next = () => setCurrent(new Date(year, month + 1, 1));

  return (
    <div className="flex-1 overflow-y-auto p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 max-w-4xl mx-auto">
        <button
          onClick={prev}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <ChevronLeft size={16} />
        </button>
        <h2 className="text-base font-semibold text-white">
          {MONTH_NAMES[month]} {year}
        </h2>
        <button
          onClick={next}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Day name headers */}
      <div className="grid grid-cols-7 max-w-4xl mx-auto mb-1">
        {DAY_NAMES.map((d) => (
          <div key={d} className="text-center text-xs font-medium text-slate-500 py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1 max-w-4xl mx-auto">
        {cells.map((day, idx) => {
          if (day === null) return <div key={`e-${idx}`} className="min-h-[80px]" />;

          const isToday =
            today.getDate() === day &&
            today.getMonth() === month &&
            today.getFullYear() === year;
          const dayCards = cardsForDay(day);
          const hasOverdue = dayCards.some(
            (c) => c.dueDate && new Date(c.dueDate) < today
          );

          return (
            <div
              key={day}
              className={cn(
                "min-h-[80px] rounded-lg p-1.5 border transition-colors",
                isToday
                  ? "border-violet-500/50 bg-violet-500/5"
                  : hasOverdue
                  ? "border-rose-500/30 bg-rose-500/5"
                  : "border-slate-800 hover:border-slate-700"
              )}
            >
              <span
                className={cn(
                  "text-xs font-medium inline-flex w-5 h-5 items-center justify-center rounded-full mb-1",
                  isToday ? "bg-violet-500 text-white" : "text-slate-500"
                )}
              >
                {day}
              </span>

              <div className="space-y-0.5">
                {dayCards.slice(0, 3).map((card) => {
                  const label = LABEL_CONFIG[card.label] ?? LABEL_CONFIG.none;
                  return (
                    <button
                      key={card.id}
                      onClick={() => onCardClick(card)}
                      className={cn(
                        "w-full text-left text-[10px] px-1.5 py-0.5 rounded truncate block leading-relaxed hover:opacity-80 transition-opacity",
                        label.bg,
                        label.color
                      )}
                    >
                      {card.title}
                    </button>
                  );
                })}
                {dayCards.length > 3 && (
                  <span className="text-[10px] text-slate-600 pl-1">
                    +{dayCards.length - 3} daha
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty state */}
      {cardsThisMonth.length === 0 && (
        <div className="flex flex-col items-center justify-center mt-16 gap-3">
          <CalendarDays size={32} className="text-slate-700" />
          <p className="text-slate-500 text-sm">
            {MONTH_NAMES[month]} ayında son tarihli kart yok.
          </p>
          <p className="text-slate-600 text-xs">
            Kartlara son tarih ekleyin — burada görünecekler.
          </p>
        </div>
      )}

      {/* Legend */}
      {cardsThisMonth.length > 0 && (
        <div className="max-w-4xl mx-auto mt-4 flex flex-wrap gap-3">
          {Object.entries(LABEL_CONFIG)
            .filter(([k]) => k !== "none")
            .map(([k, v]) => {
              const count = cardsThisMonth.filter((c) => c.label === k).length;
              if (!count) return null;
              return (
                <span
                  key={k}
                  className={cn(
                    "inline-flex items-center gap-1.5 text-[11px] px-2 py-1 rounded-full",
                    v.bg,
                    v.color
                  )}
                >
                  {v.label} ({count})
                </span>
              );
            })}
        </div>
      )}
    </div>
  );
}
