import { User, Board, Column, Card, ActivityLog } from "./types";

const KEYS = {
  users: "taskflow_users",
  currentUser: "taskflow_current_user",
  boards: "taskflow_boards",
  columns: "taskflow_columns",
  cards: "taskflow_cards",
  activities: "taskflow_activities",
} as const;

function get<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function set<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
}

export const storage = {
  getUsers: (): User[] => get<User[]>(KEYS.users, []),
  saveUsers: (users: User[]) => set(KEYS.users, users),

  getCurrentUser: (): User | null => get<User | null>(KEYS.currentUser, null),
  saveCurrentUser: (user: User | null) => set(KEYS.currentUser, user),

  getBoards: (): Board[] => get<Board[]>(KEYS.boards, []),
  saveBoards: (boards: Board[]) => set(KEYS.boards, boards),

  getColumns: (): Column[] => get<Column[]>(KEYS.columns, []),
  saveColumns: (cols: Column[]) => set(KEYS.columns, cols),

  getCards: (): Card[] => get<Card[]>(KEYS.cards, []),
  saveCards: (cards: Card[]) => set(KEYS.cards, cards),

  getActivities: (): ActivityLog[] => get<ActivityLog[]>(KEYS.activities, []),
  saveActivities: (logs: ActivityLog[]) => set(KEYS.activities, logs),

  clearAll: () => {
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
  },
};
