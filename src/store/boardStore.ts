"use client";
import { create } from "zustand";
import { v4 as uuid } from "uuid";
import { Board, Column, Card, CardLabel, ActivityLog, ChecklistItem } from "@/lib/types";
import { storage } from "@/lib/storage";

interface BoardStore {
  boards: Board[];
  columns: Column[];
  cards: Card[];
  activities: ActivityLog[];

  init: () => void;

  addBoard: (title: string, description: string, color: string, userId: string, templateColumns?: string[], templateId?: string) => Board;
  deleteBoard: (boardId: string) => void;

  addColumn: (boardId: string, title: string) => void;
  updateColumn: (columnId: string, title: string) => void;
  updateColumnColor: (columnId: string, color: string) => void;
  deleteColumn: (columnId: string) => void;
  reorderColumns: (boardId: string, orderedIds: string[]) => void;

  addCard: (columnId: string, boardId: string, title: string, extras?: { description?: string; label?: CardLabel; dueDate?: string; checklist?: ChecklistItem[] }) => void;
  updateCard: (cardId: string, updates: Partial<Pick<Card, "title" | "description" | "label" | "dueDate" | "checklist">>) => void;
  duplicateCard: (cardId: string) => void;
  deleteCard: (cardId: string) => void;
  reorderCards: (columnId: string, orderedIds: string[]) => void;
  bulkSaveCards: (boardId: string, boardCards: Card[]) => void;

  clearActivities: (boardId: string) => void;
}

function pushActivity(current: ActivityLog[], entry: Omit<ActivityLog, "id" | "timestamp">): ActivityLog[] {
  const log: ActivityLog = { ...entry, id: uuid(), timestamp: new Date().toISOString() };
  const next = [log, ...current].slice(0, 300);
  storage.saveActivities(next);
  return next;
}

export const useBoardStore = create<BoardStore>((set, get) => ({
  boards: [], columns: [], cards: [], activities: [],

  init: () => {
    set({ boards: storage.getBoards(), columns: storage.getColumns(), cards: storage.getCards(), activities: storage.getActivities() });
  },

  // ── Boards ──────────────────────────────────────────────────────────────
  addBoard: (title, description, color, userId, templateColumns = [], templateId) => {
    const board: Board = { id: uuid(), title, description, color, userId, templateId, createdAt: new Date().toISOString() };
    const boards = [...get().boards, board];
    storage.saveBoards(boards);

    // Add template columns
    const newCols: Column[] = templateColumns.map((colTitle, i) => ({ id: uuid(), boardId: board.id, title: colTitle, order: i }));
    const columns = [...get().columns, ...newCols];
    storage.saveColumns(columns);
    set({ boards, columns });
    return board;
  },

  deleteBoard: (boardId) => {
    const boards = get().boards.filter((b) => b.id !== boardId);
    const deletedColIds = get().columns.filter((c) => c.boardId === boardId).map((c) => c.id);
    const columns = get().columns.filter((c) => c.boardId !== boardId);
    const cards = get().cards.filter((c) => !deletedColIds.includes(c.columnId));
    const activities = get().activities.filter((a) => a.boardId !== boardId);
    storage.saveBoards(boards); storage.saveColumns(columns); storage.saveCards(cards); storage.saveActivities(activities);
    set({ boards, columns, cards, activities });
  },

  // ── Columns ─────────────────────────────────────────────────────────────
  addColumn: (boardId, title) => {
    const existing = get().columns.filter((c) => c.boardId === boardId);
    const order = existing.length > 0 ? Math.max(...existing.map((c) => c.order)) + 1 : 0;
    const col: Column = { id: uuid(), boardId, title, order };
    const columns = [...get().columns, col];
    storage.saveColumns(columns);
    set({ columns });
  },

  updateColumn: (columnId, title) => {
    const columns = get().columns.map((c) => (c.id === columnId ? { ...c, title } : c));
    storage.saveColumns(columns);
    set({ columns });
  },

  updateColumnColor: (columnId, color) => {
    const columns = get().columns.map((c) => (c.id === columnId ? { ...c, color } : c));
    storage.saveColumns(columns);
    set({ columns });
  },

  deleteColumn: (columnId) => {
    const columns = get().columns.filter((c) => c.id !== columnId);
    const cards = get().cards.filter((c) => c.columnId !== columnId);
    storage.saveColumns(columns); storage.saveCards(cards);
    set({ columns, cards });
  },

  reorderColumns: (boardId, orderedIds) => {
    const columns = get().columns.map((c) => {
      if (c.boardId !== boardId) return c;
      const idx = orderedIds.indexOf(c.id);
      return idx >= 0 ? { ...c, order: idx } : c;
    });
    storage.saveColumns(columns);
    set({ columns });
  },

  // ── Cards ────────────────────────────────────────────────────────────────
  addCard: (columnId, boardId, title, extras) => {
    const existing = get().cards.filter((c) => c.columnId === columnId);
    const order = existing.length > 0 ? Math.max(...existing.map((c) => c.order)) + 1 : 0;
    const card: Card = {
      id: uuid(), columnId, boardId, title,
      description: extras?.description, label: extras?.label ?? "none",
      dueDate: extras?.dueDate, checklist: extras?.checklist,
      order, createdAt: new Date().toISOString(),
    };
    const cards = [...get().cards, card];
    storage.saveCards(cards);
    const colTitle = get().columns.find((c) => c.id === columnId)?.title ?? "";
    const activities = pushActivity(get().activities, { boardId, cardId: card.id, cardTitle: title, action: "created", toColumnTitle: colTitle });
    set({ cards, activities });
  },

  updateCard: (cardId, updates) => {
    const oldCard = get().cards.find((c) => c.id === cardId);
    const cards = get().cards.map((c) => (c.id === cardId ? { ...c, ...updates } : c));
    storage.saveCards(cards);
    const activities = oldCard
      ? pushActivity(get().activities, { boardId: oldCard.boardId, cardId, cardTitle: updates.title ?? oldCard.title, action: "updated" })
      : get().activities;
    set({ cards, activities });
  },

  duplicateCard: (cardId) => {
    const src = get().cards.find((c) => c.id === cardId);
    if (!src) return;
    const sameCol = get().cards.filter((c) => c.columnId === src.columnId);
    const order = sameCol.length > 0 ? Math.max(...sameCol.map((c) => c.order)) + 1 : 0;
    const copy: Card = { ...src, id: uuid(), title: `${src.title} (Kopya)`, order, createdAt: new Date().toISOString() };
    const cards = [...get().cards, copy];
    storage.saveCards(cards);
    const activities = pushActivity(get().activities, { boardId: src.boardId, cardId: copy.id, cardTitle: copy.title, action: "created" });
    set({ cards, activities });
  },

  deleteCard: (cardId) => {
    const oldCard = get().cards.find((c) => c.id === cardId);
    const cards = get().cards.filter((c) => c.id !== cardId);
    storage.saveCards(cards);
    const activities = oldCard
      ? pushActivity(get().activities, { boardId: oldCard.boardId, cardId, cardTitle: oldCard.title, action: "deleted" })
      : get().activities;
    set({ cards, activities });
  },

  reorderCards: (columnId, orderedIds) => {
    const cards = get().cards.map((c) => {
      if (c.columnId !== columnId) return c;
      const idx = orderedIds.indexOf(c.id);
      return idx >= 0 ? { ...c, order: idx } : c;
    });
    storage.saveCards(cards); set({ cards });
  },

  bulkSaveCards: (boardId, boardCards) => {
    const currentCards = get().cards.filter((c) => c.boardId === boardId);
    const allColumns = get().columns;
    let activities = get().activities;

    for (const newCard of boardCards) {
      const oldCard = currentCards.find((c) => c.id === newCard.id);
      if (oldCard && oldCard.columnId !== newCard.columnId) {
        const fromTitle = allColumns.find((c) => c.id === oldCard.columnId)?.title ?? "";
        const toTitle = allColumns.find((c) => c.id === newCard.columnId)?.title ?? "";
        activities = pushActivity(activities, { boardId, cardId: newCard.id, cardTitle: newCard.title, action: "moved", fromColumnTitle: fromTitle, toColumnTitle: toTitle });
      }
    }
    const merged = [...get().cards.filter((c) => c.boardId !== boardId), ...boardCards];
    storage.saveCards(merged);
    set({ cards: merged, activities });
  },

  clearActivities: (boardId) => {
    const activities = get().activities.filter((a) => a.boardId !== boardId);
    storage.saveActivities(activities);
    set({ activities });
  },
}));
