import { v4 as uuid } from "uuid";
import { storage } from "./storage";
import { User, Board, Column, Card, ActivityLog } from "./types";

const DEMO_EMAIL = "demo@taskflow.com";
const DEMO_PASSWORD = "demo123";

export function seedDemoAccount() {
  if (typeof window === "undefined") return;
  const users = storage.getUsers();
  if (users.find((u) => u.email === DEMO_EMAIL)) return; // already seeded

  const demoUser: User = {
    id: uuid(),
    name: "Demo Kullanıcı",
    email: DEMO_EMAIL,
    password: DEMO_PASSWORD,
    createdAt: new Date(Date.now() - 7 * 86400000).toISOString(),
  };
  storage.saveUsers([...users, demoUser]);

  const uid = demoUser.id;
  const now = Date.now();

  // ── Board 1: Web Sitesi Yenileme ─────────────────────────────────────
  const b1: Board = { id: uuid(), title: "Web Sitesi Yenileme", description: "Kurumsal site yenileme projesi", userId: uid, color: "#7c3aed", templateId: "scrum", createdAt: new Date(now - 6 * 86400000).toISOString() };
  const b1cols: Column[] = [
    { id: uuid(), boardId: b1.id, title: "Backlog", order: 0 },
    { id: uuid(), boardId: b1.id, title: "Yapılacak", order: 1 },
    { id: uuid(), boardId: b1.id, title: "Devam Ediyor", order: 2 },
    { id: uuid(), boardId: b1.id, title: "Test", order: 3 },
    { id: uuid(), boardId: b1.id, title: "Tamamlandı", order: 4, color: "#059669" },
  ];
  const b1cards: Card[] = [
    { id: uuid(), columnId: b1cols[0].id, boardId: b1.id, title: "SEO optimizasyonu yapılacak", description: "Tüm sayfalar için meta tag ve sitemap güncellenmeli.", label: "improvement", order: 0, createdAt: new Date(now - 5 * 86400000).toISOString() },
    { id: uuid(), columnId: b1cols[0].id, boardId: b1.id, title: "Blog modülü tasarımı", label: "design", order: 1, createdAt: new Date(now - 5 * 86400000).toISOString() },
    { id: uuid(), columnId: b1cols[1].id, boardId: b1.id, title: "Ana sayfa hero section", description: "Animasyonlu hero bölümü ve CTA butonu.", label: "feature", order: 0, dueDate: new Date(now + 2 * 86400000).toISOString().split("T")[0], createdAt: new Date(now - 4 * 86400000).toISOString() },
    { id: uuid(), columnId: b1cols[1].id, boardId: b1.id, title: "İletişim formu doğrulaması", label: "bug", order: 1, dueDate: new Date(now + 1 * 86400000).toISOString().split("T")[0], createdAt: new Date(now - 4 * 86400000).toISOString() },
    { id: uuid(), columnId: b1cols[2].id, boardId: b1.id, title: "Dashboard UI bileşenleri", description: "Card, button, modal bileşenler tamamlanıyor.", label: "feature", order: 0, dueDate: new Date(now + 3 * 86400000).toISOString().split("T")[0], checklist: [{ id: uuid(), text: "Button bileşeni", done: true }, { id: uuid(), text: "Card bileşeni", done: true }, { id: uuid(), text: "Modal bileşeni", done: false }, { id: uuid(), text: "Input bileşeni", done: false }], createdAt: new Date(now - 3 * 86400000).toISOString() },
    { id: uuid(), columnId: b1cols[2].id, boardId: b1.id, title: "API entegrasyonu", description: "REST API bağlantıları ve error handling.", label: "improvement", order: 1, createdAt: new Date(now - 3 * 86400000).toISOString() },
    { id: uuid(), columnId: b1cols[3].id, boardId: b1.id, title: "Giriş / Kayıt sayfası", label: "feature", order: 0, dueDate: new Date(now - 1 * 86400000).toISOString().split("T")[0], createdAt: new Date(now - 2 * 86400000).toISOString() },
    { id: uuid(), columnId: b1cols[4].id, boardId: b1.id, title: "Proje kurulumu ve altyapı", description: "Next.js, Tailwind, Zustand kurulumu tamamlandı.", label: "none", order: 0, createdAt: new Date(now - 6 * 86400000).toISOString() },
    { id: uuid(), columnId: b1cols[4].id, boardId: b1.id, title: "Figma tasarım sistemi", label: "design", order: 1, createdAt: new Date(now - 5 * 86400000).toISOString() },
  ];

  // ── Board 2: Mobil Uygulama v2 ───────────────────────────────────────
  const b2: Board = { id: uuid(), title: "Mobil Uygulama v2", description: "iOS & Android yeni sürüm geliştirme", userId: uid, color: "#2563eb", templateId: "software", createdAt: new Date(now - 4 * 86400000).toISOString() };
  const b2cols: Column[] = [
    { id: uuid(), boardId: b2.id, title: "Gereksinimler", order: 0 },
    { id: uuid(), boardId: b2.id, title: "Tasarım", order: 1, color: "#2563eb" },
    { id: uuid(), boardId: b2.id, title: "Geliştirme", order: 2 },
    { id: uuid(), boardId: b2.id, title: "Test", order: 3 },
    { id: uuid(), boardId: b2.id, title: "Yayınlandı", order: 4, color: "#059669" },
  ];
  const b2cards: Card[] = [
    { id: uuid(), columnId: b2cols[0].id, boardId: b2.id, title: "Dark mode desteği", label: "feature", order: 0, createdAt: new Date(now - 3 * 86400000).toISOString() },
    { id: uuid(), columnId: b2cols[0].id, boardId: b2.id, title: "Offline çalışma modu", description: "İnternet yokken uygulamanın çalışması.", label: "improvement", order: 1, createdAt: new Date(now - 3 * 86400000).toISOString() },
    { id: uuid(), columnId: b2cols[1].id, boardId: b2.id, title: "Onboarding ekranları tasarımı", label: "design", order: 0, dueDate: new Date(now + 5 * 86400000).toISOString().split("T")[0], checklist: [{ id: uuid(), text: "Ekran 1 - Hoş geldin", done: true }, { id: uuid(), text: "Ekran 2 - Özellikler", done: true }, { id: uuid(), text: "Ekran 3 - Hesap oluştur", done: false }], createdAt: new Date(now - 2 * 86400000).toISOString() },
    { id: uuid(), columnId: b2cols[2].id, boardId: b2.id, title: "Push notification sistemi", description: "Firebase FCM entegrasyonu.", label: "feature", order: 0, dueDate: new Date(now + 4 * 86400000).toISOString().split("T")[0], createdAt: new Date(now - 2 * 86400000).toISOString() },
    { id: uuid(), columnId: b2cols[2].id, boardId: b2.id, title: "Profil fotoğrafı yükleme", label: "feature", order: 1, createdAt: new Date(now - 1 * 86400000).toISOString() },
    { id: uuid(), columnId: b2cols[2].id, boardId: b2.id, title: "Bildirim ayarları ekranı", label: "urgent", order: 2, dueDate: new Date(now - 2 * 86400000).toISOString().split("T")[0], createdAt: new Date(now - 1 * 86400000).toISOString() },
    { id: uuid(), columnId: b2cols[3].id, boardId: b2.id, title: "Login akışı UI testleri", label: "bug", order: 0, createdAt: new Date(now - 1 * 86400000).toISOString() },
    { id: uuid(), columnId: b2cols[4].id, boardId: b2.id, title: "v1.0 App Store yayını", label: "none", order: 0, createdAt: new Date(now - 4 * 86400000).toISOString() },
  ];

  // ── Board 3: Pazarlama Sprint ────────────────────────────────────────
  const b3: Board = { id: uuid(), title: "Pazarlama Sprint", description: "Q2 dijital pazarlama kampanyaları", userId: uid, color: "#d97706", templateId: "personal", createdAt: new Date(now - 2 * 86400000).toISOString() };
  const b3cols: Column[] = [
    { id: uuid(), boardId: b3.id, title: "Fikirler", order: 0 },
    { id: uuid(), boardId: b3.id, title: "Planlama", order: 1 },
    { id: uuid(), boardId: b3.id, title: "Yürütme", order: 2, color: "#d97706" },
    { id: uuid(), boardId: b3.id, title: "Tamamlandı", order: 3, color: "#059669" },
  ];
  const b3cards: Card[] = [
    { id: uuid(), columnId: b3cols[0].id, boardId: b3.id, title: "LinkedIn içerik takvimi", label: "improvement", order: 0, createdAt: new Date(now - 2 * 86400000).toISOString() },
    { id: uuid(), columnId: b3cols[0].id, boardId: b3.id, title: "Influencer ortaklık görüşmeleri", label: "feature", order: 1, createdAt: new Date(now - 1 * 86400000).toISOString() },
    { id: uuid(), columnId: b3cols[1].id, boardId: b3.id, title: "Google Ads kampanyası", description: "Q2 için hedef kitle ve bütçe planı.", label: "urgent", order: 0, dueDate: new Date(now + 7 * 86400000).toISOString().split("T")[0], checklist: [{ id: uuid(), text: "Bütçe onayı", done: true }, { id: uuid(), text: "Hedef kitle seçimi", done: true }, { id: uuid(), text: "Reklam metinleri", done: false }, { id: uuid(), text: "A/B test planı", done: false }], createdAt: new Date(now - 1 * 86400000).toISOString() },
    { id: uuid(), columnId: b3cols[2].id, boardId: b3.id, title: "Instagram story serileri", label: "design", order: 0, dueDate: new Date(now + 2 * 86400000).toISOString().split("T")[0], createdAt: new Date(now - 0 * 86400000).toISOString() },
    { id: uuid(), columnId: b3cols[2].id, boardId: b3.id, title: "E-posta bülteni tasarımı", label: "design", order: 1, createdAt: new Date(now - 0 * 86400000).toISOString() },
    { id: uuid(), columnId: b3cols[3].id, boardId: b3.id, title: "Web sitesi SEO analizi", label: "none", order: 0, createdAt: new Date(now - 2 * 86400000).toISOString() },
    { id: uuid(), columnId: b3cols[3].id, boardId: b3.id, title: "Marka kimliği dokümanı", label: "none", order: 1, createdAt: new Date(now - 2 * 86400000).toISOString() },
  ];

  // ── Save everything ──────────────────────────────────────────────────
  const boards = storage.getBoards();
  storage.saveBoards([...boards, b1, b2, b3]);

  const cols = storage.getColumns();
  storage.saveColumns([...cols, ...b1cols, ...b2cols, ...b3cols]);

  const cards = storage.getCards();
  storage.saveCards([...cards, ...b1cards, ...b2cards, ...b3cards]);

  // Seed some activities
  const activities: ActivityLog[] = [
    { id: uuid(), boardId: b1.id, cardId: b1cards[4].id, cardTitle: b1cards[4].title, action: "moved", fromColumnTitle: "Yapılacak", toColumnTitle: "Devam Ediyor", timestamp: new Date(now - 1 * 86400000).toISOString() },
    { id: uuid(), boardId: b1.id, cardId: b1cards[6].id, cardTitle: b1cards[6].title, action: "moved", fromColumnTitle: "Devam Ediyor", toColumnTitle: "Test", timestamp: new Date(now - 12 * 3600000).toISOString() },
    { id: uuid(), boardId: b1.id, cardId: b1cards[2].id, cardTitle: b1cards[2].title, action: "created", toColumnTitle: "Yapılacak", timestamp: new Date(now - 4 * 86400000).toISOString() },
    { id: uuid(), boardId: b2.id, cardId: b2cards[3].id, cardTitle: b2cards[3].title, action: "moved", fromColumnTitle: "Gereksinimler", toColumnTitle: "Geliştirme", timestamp: new Date(now - 6 * 3600000).toISOString() },
    { id: uuid(), boardId: b2.id, cardId: b2cards[7].id, cardTitle: b2cards[7].title, action: "moved", fromColumnTitle: "Test", toColumnTitle: "Yayınlandı", timestamp: new Date(now - 4 * 86400000).toISOString() },
  ];
  const existing = storage.getActivities();
  storage.saveActivities([...activities, ...existing]);
}
