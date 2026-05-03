"use client";
import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  DndContext, DragEndEvent, DragOverEvent, DragOverlay, DragStartEvent,
  PointerSensor, TouchSensor, closestCenter, useSensor, useSensors,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, horizontalListSortingStrategy } from "@dnd-kit/sortable";
import { createPortal } from "react-dom";
import { Plus, ArrowLeft, LogOut, Search, X, History, Keyboard, CalendarDays, LayoutDashboard } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { useBoardStore } from "@/store/boardStore";
import { Card, Column } from "@/lib/types";
import { KanbanColumn } from "@/components/kanban/KanbanColumn";
import { KanbanCard } from "@/components/kanban/KanbanCard";
import { CardModal } from "@/components/kanban/CardModal";
import { ActivityPanel } from "@/components/kanban/ActivityPanel";
import { CalendarView } from "@/components/kanban/CalendarView";
import { KeyboardShortcutsModal } from "@/components/kanban/KeyboardShortcutsModal";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

type ViewMode = "board" | "calendar";

export default function BoardPage() {
  const params = useParams();
  const boardId = params.id as string;
  const router = useRouter();

  const { currentUser, logout, init: initAuth } = useAuthStore();
  const { boards, columns, cards, activities, init: initBoards, addColumn, reorderColumns, bulkSaveCards } =
    useBoardStore();

  const [isAddingColumn, setIsAddingColumn] = useState(false);
  const [newColumnTitle, setNewColumnTitle] = useState("");
  const [activeCard, setActiveCard] = useState<Card | null>(null);
  const [activeColumn, setActiveColumn] = useState<Column | null>(null);
  const [localColumns, setLocalColumns] = useState<Column[]>([]);
  const [localCards, setLocalCards] = useState<Card[]>([]);
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const [createModalColumnId, setCreateModalColumnId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showActivity, setShowActivity] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("board");
  const [showShortcuts, setShowShortcuts] = useState(false);

  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => { initAuth(); initBoards(); }, []);

  useEffect(() => {
    if (activeCard || activeColumn) return;
    setLocalColumns(columns.filter((c) => c.boardId === boardId).sort((a, b) => a.order - b.order));
  }, [columns, boardId, activeCard, activeColumn]);

  useEffect(() => {
    if (activeCard) return;
    setLocalCards(cards.filter((c) => c.boardId === boardId));
  }, [cards, boardId, activeCard]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!useAuthStore.getState().currentUser) router.replace("/auth");
    }, 200);
    return () => clearTimeout(timer);
  }, [currentUser]);

  // ── Keyboard shortcuts ────────────────────────────────────────────────
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      const isInput = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

      if (e.key === "Escape") {
        setSearchQuery("");
        setSelectedCard(null);
        setCreateModalColumnId(null);
        setShowShortcuts(false);
        setIsAddingColumn(false);
        return;
      }
      if (isInput) return;

      if (e.key === "/" || e.key === "f") {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (e.key === "?" || e.key === "h") {
        setShowShortcuts((v) => !v);
      } else if (e.key === "n" || e.key === "N") {
        const firstCol = localColumns[0];
        if (firstCol) setCreateModalColumnId(firstCol.id);
      } else if (e.key === "s" || e.key === "S") {
        setIsAddingColumn(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [localColumns]);

  const board = boards.find((b) => b.id === boardId);
  const totalCards = localCards.length;
  const boardActivities = activities.filter((a) => a.boardId === boardId).length;
  const filteredCards = searchQuery.trim()
    ? localCards.filter((c) =>
        c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.description?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : localCards;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const type = event.active.data.current?.type;
    if (type === "card") setActiveCard((event.active.data.current?.card as Card) ?? null);
    else if (type === "column") setActiveColumn(localColumns.find((c) => c.id === event.active.id) ?? null);
  };

  const handleDragOver = useCallback((event: DragOverEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    if (active.data.current?.type !== "card") return;
    const activeId = active.id as string;

    setLocalCards((prev) => {
      const activeCard = prev.find((c) => c.id === activeId);
      if (!activeCard) return prev;
      const overCard = prev.find((c) => c.id === over.id);
      const overCol = over.data.current?.type === "column" ? (over.id as string) : null;
      const targetColumnId = overCard ? overCard.columnId : overCol;
      if (!targetColumnId) return prev;

      if (activeCard.columnId === targetColumnId) {
        const colCards = prev.filter((c) => c.columnId === targetColumnId).sort((a, b) => a.order - b.order);
        const oldIdx = colCards.findIndex((c) => c.id === activeId);
        const newIdx = overCard ? colCards.findIndex((c) => c.id === over.id) : colCards.length - 1;
        if (oldIdx === newIdx) return prev;
        const reordered = arrayMove(colCards, oldIdx, newIdx).map((c, i) => ({ ...c, order: i }));
        return [...prev.filter((c) => c.columnId !== targetColumnId), ...reordered];
      } else {
        const srcCards = prev.filter((c) => c.columnId === activeCard.columnId && c.id !== activeId).sort((a, b) => a.order - b.order).map((c, i) => ({ ...c, order: i }));
        const dstCards = prev.filter((c) => c.columnId === targetColumnId && c.id !== activeId).sort((a, b) => a.order - b.order);
        const insertAt = overCard ? dstCards.findIndex((c) => c.id === over.id) : dstCards.length;
        const movedCard = { ...activeCard, columnId: targetColumnId };
        dstCards.splice(insertAt >= 0 ? insertAt : dstCards.length, 0, movedCard);
        const reorderedDst = dstCards.map((c, i) => ({ ...c, order: i }));
        return [...prev.filter((c) => c.columnId !== activeCard.columnId && c.columnId !== targetColumnId), ...srcCards, ...reorderedDst];
      }
    });
  }, []);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    const type = active.data.current?.type;
    setActiveCard(null); setActiveColumn(null);
    if (!over) { setLocalCards(cards.filter((c) => c.boardId === boardId)); return; }
    if (type === "column") {
      const oldIdx = localColumns.findIndex((c) => c.id === active.id);
      const newIdx = localColumns.findIndex((c) => c.id === over.id);
      if (oldIdx !== newIdx && newIdx >= 0) {
        const reordered = arrayMove(localColumns, oldIdx, newIdx);
        setLocalColumns(reordered);
        reorderColumns(boardId, reordered.map((c) => c.id));
      }
    } else if (type === "card") {
      bulkSaveCards(boardId, localCards);
    }
  };

  const handleAddColumn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColumnTitle.trim()) return;
    addColumn(boardId, newColumnTitle.trim());
    setNewColumnTitle(""); setIsAddingColumn(false);
  };

  if (!board) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-slate-400">Board bulunamadı.</p>
          <Button onClick={() => router.push("/dashboard")}><ArrowLeft size={16} /> Dashboard'a Dön</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-slate-950 overflow-hidden">
      {/* Header */}
      <header className="flex-shrink-0 border-b border-slate-800 bg-slate-900/90 backdrop-blur z-20">
        <div className="px-3 h-11 flex items-center gap-2 w-full">
          {/* Left */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <button onClick={() => router.push("/dashboard")} className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors">
              <ArrowLeft size={16} />
            </button>
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: board.color }} />
            <h1 className="text-sm font-semibold text-white truncate max-w-[100px] sm:max-w-xs">{board.title}</h1>
          </div>

          {/* Center: Search */}
          <div className="flex-1 mx-3">
            <div className="relative max-w-sm mx-auto">
              <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
              <input
                ref={searchRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Kart ara... (/)"
                className="w-full bg-slate-800 border border-slate-700 text-white placeholder:text-slate-500 rounded-lg pl-7 pr-7 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-violet-500"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery("")} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">
                  <X size={11} />
                </button>
              )}
            </div>
          </div>

          {/* Right */}
          <div className="flex items-center gap-1.5 flex-shrink-0 ml-auto">
            {/* View toggle */}
            <div className="hidden sm:flex bg-slate-800 border border-slate-700 rounded-lg p-0.5">
              <button onClick={() => setViewMode("board")} className={cn("flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium transition-all", viewMode === "board" ? "bg-slate-700 text-white" : "text-slate-500 hover:text-slate-300")} title="Tahta görünümü">
                <LayoutDashboard size={12} />
                <span className="hidden md:inline">Tahta</span>
              </button>
              <button onClick={() => setViewMode("calendar")} className={cn("flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium transition-all", viewMode === "calendar" ? "bg-slate-700 text-white" : "text-slate-500 hover:text-slate-300")} title="Takvim görünümü">
                <CalendarDays size={12} />
                <span className="hidden md:inline">Takvim</span>
              </button>
            </div>

            {/* Stats */}
            <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-500 bg-slate-800/60 border border-slate-700/60 rounded-lg px-2.5 py-1.5">
              <span className="tabular-nums font-medium text-slate-400">{totalCards}</span>
              <span>kart</span>
              <span className="text-slate-700">·</span>
              <span className="tabular-nums font-medium text-slate-400">{localColumns.length}</span>
              <span>sütun</span>
            </div>

            {/* Activity */}
            <button onClick={() => setShowActivity(!showActivity)} className={cn("relative p-1.5 rounded-lg transition-colors", showActivity ? "text-violet-400 bg-violet-500/20" : "text-slate-500 hover:text-white hover:bg-white/10")} title="Aktivite Geçmişi">
              <History size={15} />
              {boardActivities > 0 && <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-violet-500 rounded-full" />}
            </button>

            {/* Keyboard shortcuts */}
            <button onClick={() => setShowShortcuts(true)} className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-white/10 transition-colors" title="Klavye Kısayolları (?)">
              <Keyboard size={15} />
            </button>

            {/* Add Column */}
            <button onClick={() => setIsAddingColumn(true)} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-medium transition-all hover:scale-105" title="Yeni Sütun (S)">
              <Plus size={13} /> <span className="hidden sm:inline">Sütun Ekle</span>
            </button>

            {/* Logout */}
            <button onClick={() => { logout(); router.replace("/auth"); }} className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-white/10 transition-colors" title="Çıkış">
              <LogOut size={15} />
            </button>
          </div>
        </div>

        {searchQuery && (
          <div className="px-3 pb-1.5 text-xs text-violet-400">
            "{searchQuery}" için {filteredCards.length} kart bulundu
          </div>
        )}
      </header>

      {/* Main content */}
      {viewMode === "calendar" ? (
        <CalendarView cards={localCards} columns={localColumns} onCardClick={setSelectedCard} />
      ) : (
        <div className="flex-1 overflow-y-auto md:overflow-y-hidden md:overflow-x-auto">
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={handleDragStart} onDragOver={handleDragOver} onDragEnd={handleDragEnd}>
            <div className="flex flex-col gap-2 p-2 md:flex-row md:items-start md:gap-3 md:p-4 md:w-max md:min-w-full md:h-full">
              <SortableContext items={localColumns.map((c) => c.id)} strategy={horizontalListSortingStrategy}>
                {localColumns.map((column) => {
                  const columnCards = filteredCards.filter((c) => c.columnId === column.id).sort((a, b) => a.order - b.order);
                  return (
                    <KanbanColumn key={column.id} column={column} cards={columnCards} onCardClick={setSelectedCard} onAddCard={(colId) => setCreateModalColumnId(colId)} />
                  );
                })}
              </SortableContext>

              {isAddingColumn && (
                <form onSubmit={handleAddColumn} className="w-full md:flex-shrink-0 md:w-64 bg-slate-800/80 border border-slate-700 rounded-xl p-3 space-y-2">
                  <input type="text" value={newColumnTitle} onChange={(e) => setNewColumnTitle(e.target.value)}
                    onKeyDown={(e) => e.key === "Escape" && setIsAddingColumn(false)}
                    placeholder="Sütun adı..." autoFocus
                    className="w-full bg-slate-900 border border-slate-700 text-white placeholder:text-slate-500 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" />
                  <div className="flex gap-2">
                    <Button type="submit" size="sm" className="flex-1" disabled={!newColumnTitle.trim()}><Plus size={13} /> Ekle</Button>
                    <Button type="button" variant="ghost" size="sm" onClick={() => { setIsAddingColumn(false); setNewColumnTitle(""); }}>İptal</Button>
                  </div>
                </form>
              )}
            </div>

            {typeof document !== "undefined" && createPortal(
              <DragOverlay dropAnimation={{ duration: 180, easing: "cubic-bezier(0.18,0.67,0.6,1.22)" }}>
                {activeCard && <KanbanCard card={activeCard} onClick={() => {}} isOverlay />}
                {activeColumn && <KanbanColumn column={activeColumn} cards={localCards.filter((c) => c.columnId === activeColumn.id).sort((a, b) => a.order - b.order)} onCardClick={() => {}} onAddCard={() => {}} isOverlay />}
              </DragOverlay>,
              document.body
            )}
          </DndContext>
        </div>
      )}

      {/* Panels & Modals */}
      <ActivityPanel boardId={boardId} isOpen={showActivity} onClose={() => setShowActivity(false)} />
      <KeyboardShortcutsModal isOpen={showShortcuts} onClose={() => setShowShortcuts(false)} />
      <CardModal key={selectedCard?.id ?? "edit-closed"} card={selectedCard} isOpen={!!selectedCard} onClose={() => setSelectedCard(null)} />
      <CardModal key={createModalColumnId ?? "create-closed"} columnId={createModalColumnId ?? undefined} boardId={boardId} isOpen={!!createModalColumnId} onClose={() => setCreateModalColumnId(null)} />
    </div>
  );
}
