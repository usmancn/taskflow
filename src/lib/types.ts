export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  createdAt: string;
}

export interface Board {
  id: string;
  title: string;
  description?: string;
  userId: string;
  color: string;
  templateId?: string;
  createdAt: string;
}

export interface Column {
  id: string;
  boardId: string;
  title: string;
  order: number;
  color?: string;
}

export type CardLabel = "bug" | "feature" | "improvement" | "urgent" | "design" | "none";

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface Card {
  id: string;
  columnId: string;
  boardId: string;
  title: string;
  description?: string;
  order: number;
  label: CardLabel;
  dueDate?: string;
  checklist?: ChecklistItem[];
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  boardId: string;
  cardId: string;
  cardTitle: string;
  action: "created" | "moved" | "updated" | "deleted";
  fromColumnTitle?: string;
  toColumnTitle?: string;
  timestamp: string;
}

export interface BoardTemplate {
  id: string;
  name: string;
  description: string;
  columns: string[];
  emoji: string;
}

export const BOARD_TEMPLATES: BoardTemplate[] = [
  { id: "blank", name: "Boş Board", description: "Sıfırdan başla", columns: [], emoji: "📋" },
  { id: "scrum", name: "Scrum Sprint", description: "Agile geliştirme için", columns: ["Backlog", "Yapılacak", "Devam Ediyor", "Test", "Tamamlandı"], emoji: "🏃" },
  { id: "software", name: "Yazılım Projesi", description: "Yazılım geliştirme süreçleri", columns: ["Gereksinimler", "Tasarım", "Geliştirme", "Test", "Yayınlandı"], emoji: "💻" },
  { id: "kanban", name: "Temel Kanban", description: "Klasik Kanban tahtası", columns: ["Yapılacak", "Devam Ediyor", "Tamamlandı"], emoji: "📌" },
  { id: "personal", name: "Kişisel Planlama", description: "Günlük görev takibi", columns: ["Bugün", "Bu Hafta", "Beklemede", "Tamamlandı"], emoji: "✅" },
];

export interface AppState {
  currentUser: User | null;
  boards: Board[];
  columns: Column[];
  cards: Card[];
  activities: ActivityLog[];
}
