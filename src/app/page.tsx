"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Kanban, Zap, Users, BarChart3, Clock, Shield, ArrowRight, CheckCircle2, GripHorizontal, History } from "lucide-react";
import { useAuthStore } from "@/store/authStore";

const FEATURES = [
  { icon: GripHorizontal, title: "Sürükle & Bırak", desc: "dnd-kit ile akıcı sürükleme. Kartları sütunlar arasında kolayca taşıyın, sıralama korunur.", color: "text-violet-400", bg: "bg-violet-500/10", border: "border-violet-500/20" },
  { icon: Zap, title: "Anlık Güncelleme", desc: "Optimistik UI ile sürüklerken görsel geri bildirim. Gecikme hissettirmez.", color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20" },
  { icon: History, title: "Aktivite Geçmişi", desc: "Kart ne zaman hangi sütuna taşındı? Tüm geçmişi kayıt altında tutun.", color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20" },
  { icon: Clock, title: "Son Tarih Takibi", desc: "Son tarihe yakın ve gecikmiş görevler otomatik olarak işaretlenir.", color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20" },
  { icon: BarChart3, title: "Board İstatistikleri", desc: "Her sütundaki kart dağılımını ve ilerlemeyi grafikle takip edin.", color: "text-rose-400", bg: "bg-rose-500/10", border: "border-rose-500/20" },
  { icon: Users, title: "Çoklu Board", desc: "Her proje için ayrı board oluşturun, renklerle kategorize edin.", color: "text-cyan-400", bg: "bg-cyan-500/10", border: "border-cyan-500/20" },
];

const MOCK_COLUMNS = [
  { title: "Yapılacak", color: "border-slate-600", badge: "bg-slate-700", cards: ["Giriş tasarımı", "API entegrasyonu", "Test senaryoları"], label: "bg-blue-500/20 text-blue-300" },
  { title: "Devam Ediyor", color: "border-blue-500/40", badge: "bg-blue-900/40", cards: ["Dashboard UI", "Auth sistemi"], label: "bg-amber-500/20 text-amber-300" },
  { title: "İnceleniyor", color: "border-amber-500/40", badge: "bg-amber-900/30", cards: ["Drag & Drop"], label: "bg-violet-500/20 text-violet-300" },
  { title: "Tamamlandı", color: "border-emerald-500/40", badge: "bg-emerald-900/30", cards: ["Proje kurulumu"], label: "bg-emerald-500/20 text-emerald-300" },
];

export default function LandingPage() {
  const router = useRouter();
  const { currentUser, init } = useAuthStore();

  useEffect(() => { init(); }, []);
  useEffect(() => { if (currentUser) router.replace("/dashboard"); }, [currentUser]);

  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-x-hidden">
      {/* Animated background blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-violet-600/8 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-blue-600/8 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
        <div className="absolute top-1/2 left-1/2 w-[300px] h-[300px] bg-cyan-600/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "2s" }} />
      </div>

      {/* Navbar */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-4 border-b border-slate-800/60 backdrop-blur bg-slate-950/80 sticky top-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-gradient-to-br from-violet-600 to-violet-800 rounded-xl flex items-center justify-center shadow-lg shadow-violet-900/50">
            <Kanban size={16} className="text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight">TaskFlow</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/auth" className="text-sm text-slate-400 hover:text-white transition-colors hidden sm:block">
            Giriş Yap
          </Link>
          <Link href="/auth?tab=register"
            className="text-sm bg-violet-600 hover:bg-violet-500 text-white px-4 py-2 rounded-xl transition-all font-medium shadow-lg shadow-violet-900/30 hover:scale-105">
            Ücretsiz Başla
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 pt-20 pb-12 text-center">
        <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/25 rounded-full px-4 py-1.5 mb-8">
          <div className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-pulse" />
          <span className="text-xs text-violet-300 font-medium tracking-wide">Koç Sistem Staj Projesi — 2026</span>
        </div>

        <h1 className="text-5xl sm:text-7xl font-extrabold mb-6 leading-[1.1] tracking-tight">
          Görevleri Yönet,
          <span className="block bg-gradient-to-r from-violet-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent">
            İlerlemeyi Takip Et
          </span>
        </h1>

        <p className="text-slate-400 text-lg sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
          Trello benzeri Kanban tahtanızı oluşturun. Kartları sürükle-bırak ile taşıyın,
          aktivite geçmişini takip edin, son tarihleri yönetin.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10">
          <Link href="/auth?tab=register"
            className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-violet-500 hover:from-violet-500 hover:to-violet-400 text-white font-semibold px-8 py-4 rounded-2xl transition-all hover:scale-105 shadow-xl shadow-violet-500/25 text-sm">
            Hemen Başla — Ücretsiz <ArrowRight size={18} />
          </Link>
          <Link href="/auth"
            className="flex items-center gap-2 border border-slate-700 hover:border-slate-500 bg-slate-900/50 hover:bg-slate-800 text-slate-300 hover:text-white font-medium px-8 py-4 rounded-2xl transition-all text-sm">
            Giriş Yap
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-500">
          {["Sürükle & bırak desteği", "Offline çalışır", "Mobil uyumlu", "Vercel'da canlı"].map(f => (
            <div key={f} className="flex items-center gap-1.5">
              <CheckCircle2 size={13} className="text-emerald-500 flex-shrink-0" />{f}
            </div>
          ))}
        </div>
      </section>

      {/* Mock Board Preview */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 pb-20">
        <div className="bg-slate-900/80 border border-slate-700/80 rounded-2xl overflow-hidden shadow-2xl ring-1 ring-white/5">
          {/* Fake window bar */}
          <div className="flex items-center gap-2 px-4 py-3 bg-slate-800/80 border-b border-slate-700/60">
            <div className="w-3 h-3 rounded-full bg-rose-500/70" />
            <div className="w-3 h-3 rounded-full bg-amber-500/70" />
            <div className="w-3 h-3 rounded-full bg-emerald-500/70" />
            <div className="ml-3 flex items-center gap-2">
              <div className="w-2.5 h-2.5 bg-violet-500 rounded-full" />
              <span className="text-xs font-semibold text-slate-300">Web Projesi</span>
            </div>
            <span className="ml-auto text-xs text-slate-600">8 kart · 4 sütun</span>
          </div>

          {/* Fake columns grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4">
            {MOCK_COLUMNS.map((col, i) => (
              <div key={i} className={`rounded-xl bg-slate-800/60 border ${col.color} p-3`}>
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-semibold text-slate-300">{col.title}</span>
                  <span className={`text-xs ${col.badge} rounded-full px-1.5 py-0.5 text-slate-300`}>{col.cards.length}</span>
                </div>
                <div className="space-y-1.5">
                  {col.cards.map((c, j) => (
                    <div key={j} className="bg-slate-900/80 border border-slate-700/60 rounded-lg px-2.5 py-2">
                      {j === 0 && <span className={`inline-block text-[9px] font-medium px-1.5 py-0.5 rounded-full mb-1.5 ${col.label}`}>Özellik</span>}
                      <p className="text-xs text-slate-300 leading-snug">{c}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 pb-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3">
            Her şey dahil
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto">
            48 saatte geliştirilen ama hiçbir özellikten ödün vermeyen, tam işlevsel bir Kanban uygulaması
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((f, i) => {
            const Icon = f.icon;
            return (
              <div key={i} className={`bg-slate-900/60 border ${f.border} rounded-2xl p-5 hover:bg-slate-800/60 transition-all hover:scale-[1.02] group`}>
                <div className={`${f.bg} w-11 h-11 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <Icon size={20} className={f.color} />
                </div>
                <h3 className="font-semibold text-white mb-1.5 text-sm">{f.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Tech Stack */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 pb-20">
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-8">
          <h3 className="text-center text-sm font-semibold text-slate-400 mb-6 uppercase tracking-widest">Teknoloji Yığını</h3>
          <div className="flex flex-wrap items-center justify-center gap-4">
            {[
              { name: "Next.js 16", desc: "App Router" },
              { name: "TypeScript", desc: "Tip güvenliği" },
              { name: "Tailwind CSS", desc: "Stilizasyon" },
              { name: "dnd-kit", desc: "Sürükle & Bırak" },
              { name: "Zustand", desc: "State yönetimi" },
              { name: "Vercel", desc: "Deploy" },
            ].map(t => (
              <div key={t.name} className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-center">
                <p className="text-sm font-semibold text-white">{t.name}</p>
                <p className="text-xs text-slate-500">{t.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 max-w-3xl mx-auto px-6 pb-20 text-center">
        <div className="bg-gradient-to-br from-violet-950/60 via-slate-900 to-blue-950/60 border border-violet-500/20 rounded-3xl p-12">
          <h2 className="text-3xl sm:text-4xl font-bold mb-3">Hemen dene</h2>
          <p className="text-slate-400 mb-8 text-lg">Ücretsiz hesap oluştur, ilk board'unu 30 saniyede kur.</p>
          <Link href="/auth?tab=register"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-violet-500 hover:from-violet-500 hover:to-violet-400 text-white font-bold px-10 py-4 rounded-2xl transition-all hover:scale-105 shadow-2xl shadow-violet-500/30 text-base">
            Ücretsiz Başla <ArrowRight size={20} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-800/60 px-6 py-8">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-violet-600 rounded-lg flex items-center justify-center">
              <Kanban size={11} className="text-white" />
            </div>
            <span>TaskFlow — Koç Sistem Staj Projesi 2026</span>
          </div>
          <div className="flex items-center gap-4">
            <span>Next.js 16 · dnd-kit · Zustand · Vercel</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
