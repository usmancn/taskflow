"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Layout, Trash2, LogOut, Kanban, Calendar, BarChart3, CheckSquare } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { useBoardStore } from "@/store/boardStore";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { BOARD_COLORS, formatDate } from "@/lib/utils";
import { BOARD_TEMPLATES } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
  const router = useRouter();
  const { currentUser, logout, init: initAuth } = useAuthStore();
  const { boards, columns, cards, addBoard, deleteBoard, init: initBoards } = useBoardStore();

  const [isNewBoardOpen, setIsNewBoardOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState(BOARD_COLORS[0].value);
  const [selectedTemplate, setSelectedTemplate] = useState(BOARD_TEMPLATES[0].id);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => { initAuth(); initBoards(); }, []);

  useEffect(() => {
    if (currentUser === null && typeof window !== "undefined") {
      const timer = setTimeout(() => {
        if (!useAuthStore.getState().currentUser) router.replace("/auth");
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [currentUser]);

  const userBoards = boards.filter((b) => b.userId === currentUser?.id);

  const getBoardStats = (boardId: string) => {
    const boardCols = columns.filter((c) => c.boardId === boardId).sort((a, b) => a.order - b.order);
    const boardCards = cards.filter((c) => c.boardId === boardId);
    const overdueCount = boardCards.filter(c => c.dueDate && new Date(c.dueDate) < new Date()).length;
    const checklistTotal = boardCards.reduce((sum, c) => sum + (c.checklist?.length ?? 0), 0);
    const checklistDone = boardCards.reduce((sum, c) => sum + (c.checklist?.filter(i => i.done).length ?? 0), 0);
    return { boardCols, boardCards, overdueCount, checklistTotal, checklistDone };
  };

  const handleCreateBoard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !currentUser) return;
    const tmpl = BOARD_TEMPLATES.find(t => t.id === selectedTemplate);
    const board = addBoard(title.trim(), description.trim(), color, currentUser.id, tmpl?.columns ?? [], selectedTemplate !== 'blank' ? selectedTemplate : undefined);
    setTitle(""); setDescription(""); setColor(BOARD_COLORS[0].value);
    setSelectedTemplate(BOARD_TEMPLATES[0].id);
    setIsNewBoardOpen(false);
    router.push(`/board/${board.id}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-violet-600 rounded-lg flex items-center justify-center">
              <Kanban size={16} className="text-white" />
            </div>
            <span className="text-base font-bold text-white">TaskFlow</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 text-sm text-slate-400">
              <div className="w-7 h-7 rounded-full bg-violet-600 flex items-center justify-center text-white text-xs font-bold">
                {currentUser?.name?.[0]?.toUpperCase()}
              </div>
              <span>{currentUser?.name}</span>
            </div>
            <Button variant="ghost" size="sm" onClick={() => { logout(); router.replace("/auth"); }}>
              <LogOut size={15} /><span className="hidden sm:inline">Çıkış</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Hero */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1">
            Merhaba, {currentUser?.name?.split(" ")[0]}
          </h1>
          <p className="text-slate-400 text-sm">
            {userBoards.length > 0 ? `${userBoards.length} aktif board` : "İlk board'unuzu oluşturun."}
          </p>
        </div>

        {/* Overview stats */}
        {userBoards.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
            {[
              { label: "Toplam Board", value: userBoards.length, icon: Layout, color: "text-violet-400", bg: "bg-violet-500/10" },
              { label: "Toplam Kart", value: cards.filter(c => userBoards.some(b => b.id === c.boardId)).length, icon: BarChart3, color: "text-blue-400", bg: "bg-blue-500/10" },
              {
                label: "Gecikmiş Kart",
                value: cards.filter(c => userBoards.some(b => b.id === c.boardId) && c.dueDate && new Date(c.dueDate) < new Date()).length,
                icon: Calendar, color: "text-rose-400", bg: "bg-rose-500/10"
              },
              {
                label: "Checklist İlerleme",
                value: (() => {
                  const all = cards.filter(c => userBoards.some(b => b.id === c.boardId));
                  const total = all.reduce((s, c) => s + (c.checklist?.length ?? 0), 0);
                  const done = all.reduce((s, c) => s + (c.checklist?.filter(i => i.done).length ?? 0), 0);
                  return total > 0 ? `${Math.round((done / total) * 100)}%` : "—";
                })(),
                icon: CheckSquare, color: "text-emerald-400", bg: "bg-emerald-500/10"
              },
            ].map(stat => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="bg-slate-800/60 border border-slate-700 rounded-xl p-4">
                  <div className={`${stat.bg} w-8 h-8 rounded-lg flex items-center justify-center mb-2`}>
                    <Icon size={16} className={stat.color} />
                  </div>
                  <p className="text-xl font-bold text-white">{stat.value}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{stat.label}</p>
                </div>
              );
            })}
          </div>
        )}

        {/* Board Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {/* New board */}
          <button onClick={() => setIsNewBoardOpen(true)}
            className="group h-44 border-2 border-dashed border-slate-700 hover:border-violet-500 rounded-2xl flex flex-col items-center justify-center gap-3 transition-all duration-200 hover:bg-violet-600/5">
            <div className="w-12 h-12 rounded-xl bg-slate-800 group-hover:bg-violet-600/20 border border-slate-700 group-hover:border-violet-500/50 flex items-center justify-center transition-all">
              <Plus size={22} className="text-slate-500 group-hover:text-violet-400 transition-colors" />
            </div>
            <span className="text-sm text-slate-500 group-hover:text-violet-400 font-medium transition-colors">Yeni Board Oluştur</span>
          </button>

          {/* Board cards with stats */}
          {userBoards.map((board) => {
            const { boardCols, boardCards, overdueCount } = getBoardStats(board.id);
            const colCardCounts = boardCols.map(col => ({
              title: col.title,
              count: boardCards.filter(c => c.columnId === col.id).length,
              color: col.color || board.color,
            }));
            const totalCards = boardCards.length;

            return (
              <div key={board.id} className="relative group h-44 rounded-2xl border border-slate-700 hover:border-slate-600 bg-slate-800/60 hover:bg-slate-800 transition-all duration-200 overflow-hidden cursor-pointer flex flex-col"
                onClick={() => router.push(`/board/${board.id}`)}>
                {/* Color accent */}
                <div className="h-1 flex-shrink-0" style={{ backgroundColor: board.color }} />

                <div className="p-4 flex flex-col flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <h3 className="font-semibold text-white text-sm line-clamp-1">{board.title}</h3>
                        {board.templateId && (() => {
                          const t = BOARD_TEMPLATES.find(t => t.id === board.templateId);
                          return t ? <span className="text-[10px] bg-slate-700 text-slate-400 px-1.5 py-0.5 rounded-full flex-shrink-0">{t.emoji} {t.name}</span> : null;
                        })()}
                      </div>
                      {board.description && <p className="text-xs text-slate-500 line-clamp-1">{board.description}</p>}
                    </div>
                    <button onClick={(e) => { e.stopPropagation(); setDeletingId(board.id); }}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-rose-900/40 text-slate-500 hover:text-rose-400 transition-all flex-shrink-0 ml-2">
                      <Trash2 size={13} />
                    </button>
                  </div>

                  {/* Column distribution bar */}
                  {colCardCounts.length > 0 && totalCards > 0 && (
                    <div className="mb-2">
                      <div className="flex h-1.5 rounded-full overflow-hidden gap-px">
                        {colCardCounts.filter(c => c.count > 0).map((col, i) => (
                          <div key={i} className="rounded-full" style={{ width: `${(col.count / totalCards) * 100}%`, backgroundColor: board.color + (i === colCardCounts.length - 1 ? "ff" : "99") }} />
                        ))}
                      </div>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-[10px] text-slate-500">{totalCards} kart · {boardCols.length} sütun</span>
                        {overdueCount > 0 && <span className="text-[10px] text-rose-400">{overdueCount} gecikmiş</span>}
                      </div>
                    </div>
                  )}

                  {totalCards === 0 && (
                    <p className="text-xs text-slate-600 mt-1 mb-2">{boardCols.length} sütun hazır · Kart bekleniyor</p>
                  )}

                  <div className="mt-auto flex items-center gap-1 text-[10px] text-slate-600">
                    <Calendar size={10} />
                    <span>{formatDate(board.createdAt)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* New Board Modal */}
      <Modal isOpen={isNewBoardOpen} onClose={() => setIsNewBoardOpen(false)} title="Yeni Board Oluştur">
        <form onSubmit={handleCreateBoard} className="space-y-4">
          {/* Template picker */}
          <div>
            <label className="text-xs text-slate-400 mb-2 block font-medium">Şablon Seç</label>
            <div className="grid grid-cols-1 gap-2">
              {BOARD_TEMPLATES.map((t) => (
                <button key={t.id} type="button" onClick={() => setSelectedTemplate(t.id)}
                  className={cn("flex items-center gap-3 px-3 py-2.5 rounded-xl border text-left transition-all", selectedTemplate === t.id ? "border-violet-500 bg-violet-500/10" : "border-slate-700 hover:border-slate-600 hover:bg-slate-800/50")}>
                  <span className="text-lg">{t.emoji}</span>
                  <div>
                    <p className={cn("text-sm font-medium", selectedTemplate === t.id ? "text-violet-300" : "text-white")}>{t.name}</p>
                    <p className="text-xs text-slate-500">{t.description}{t.columns.length > 0 ? ` · ${t.columns.length} sütun` : ""}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-400 mb-1.5 block font-medium">Board Adı *</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Örn: Web Projesi Sprint 1"
              className="w-full bg-slate-900 border border-slate-700 text-white placeholder:text-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" autoFocus required />
          </div>

          <div>
            <label className="text-xs text-slate-400 mb-1.5 block font-medium">Açıklama</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Kısa açıklama..." rows={2}
              className="w-full bg-slate-900 border border-slate-700 text-white placeholder:text-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none" />
          </div>

          <div>
            <label className="text-xs text-slate-400 mb-2 block font-medium">Renk</label>
            <div className="flex gap-2">
              {BOARD_COLORS.map((c) => (
                <button key={c.value} type="button" onClick={() => setColor(c.value)}
                  className={`w-7 h-7 rounded-full transition-all ${color === c.value ? "ring-2 ring-white ring-offset-2 ring-offset-slate-800 scale-110" : "hover:scale-105"}`}
                  style={{ backgroundColor: c.value }} title={c.name} />
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-1">
            <Button type="button" variant="outline" className="flex-1" onClick={() => setIsNewBoardOpen(false)}>İptal</Button>
            <Button type="submit" className="flex-1" disabled={!title.trim()}><Plus size={15} /> Oluştur</Button>
          </div>
        </form>
      </Modal>

      {/* Delete Modal */}
      <Modal isOpen={!!deletingId} onClose={() => setDeletingId(null)} title="Board Sil">
        <p className="text-slate-300 mb-6 text-sm">Bu board ve tüm sütun/kartlar kalıcı olarak silinecek.</p>
        <div className="flex gap-3">
          <Button variant="outline" className="flex-1" onClick={() => setDeletingId(null)}>Vazgeç</Button>
          <Button variant="danger" className="flex-1" onClick={() => { if (deletingId) { deleteBoard(deletingId); setDeletingId(null); } }}>
            <Trash2 size={15} /> Sil
          </Button>
        </div>
      </Modal>
    </div>
  );
}
