# TaskFlow — Kanban Proje Yönetim Tahtası

**Koç Sistem Staj Projesi 2026**

[![Live Demo](https://img.shields.io/badge/Canlı%20Demo-kocsistem--pi.vercel.app-7c3aed?style=for-the-badge)](https://kocsistem-pi.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org)
[![Vercel](https://img.shields.io/badge/Vercel-Deploy-black?style=for-the-badge&logo=vercel)](https://vercel.com)

---

## Proje Hakkında

TaskFlow, küçük yazılım ekipleri için geliştirilmiş, Trello benzeri bir Kanban proje yönetim uygulamasıdır. Ekip üyeleri görevleri sütunlar arasında sürükleyerek durumunu güncelleyebilir, kart detaylarını yönetebilir ve aktivite geçmişini takip edebilir.

**Senaryo:** Küçük bir yazılım ekibi, görevleri sütunlar arasında sürükleyerek durumunu güncelleyebildiği, Trello benzeri basit ama etkili bir görev yönetim aracına ihtiyaç duyuyor.

---

## Canlı Demo

**URL:** https://kocsistem-pi.vercel.app

### Demo Hesabı

Uygulamayı hazır verilerle incelemek için aşağıdaki bilgileri kullanabilirsiniz:

| Alan | Değer |
|------|-------|
| E-posta | `demo@taskflow.com` |
| Şifre | `demo123` |

Demo hesabında 3 board, 13 sütun, 24 kart ile etiketler, son tarihler, checklistler ve aktivite geçmişi önceden doldurulmuş olarak gelir.

---

## Özellikler

### Temel

- Kullanıcı kaydı, girişi ve çıkışı
- Çoklu board oluşturma; renk ve şablon seçimi
- Sütun ekleme, yeniden adlandırma (çift tıkla), renk özelleştirme ve sıralama
- Kart oluşturma, düzenleme, silme ve kopyalama

### Sürükle ve Bırak

- Sütunlar arası kart taşıma — optimistik UI ile gecikme hissettirmez
- Sütun içi kart sıralama
- Sütun sırası değiştirme
- Sayfa yenilemesinde sıralama ve durum korunur

### Kart Detayları

- Başlık ve açıklama
- Etiket (Bug, Feature, Improvement, Urgent, Design)
- Son tarih — gecikmiş kartlar otomatik vurgulanır
- Checklist — alt görev listesi ve tamamlanma yüzdesi
- Kart kopyalama

### Ek Özellikler

- Gerçek zamanlı kart arama ve filtreleme
- Aktivite geçmişi paneli — taşıma, oluşturma ve düzenleme kayıtları zaman damgasıyla
- Dashboard istatistikleri — board başına kart dağılımı, gecikme sayacı, checklist ilerleme yüzdesi
- Board şablonları — Scrum Sprint, Yazılım Projesi, Temel Kanban, Kişisel Planlama
- Mobil uyumlu — mobilde sütunlar dikey yığılır, yatay kaydırma gerekmez

---

## Teknoloji Yığını

| Katman | Teknoloji | Tercih Sebebi |
|--------|-----------|---------------|
| Framework | Next.js 16 (App Router) | Modern React, SSR desteği, Vercel ile native uyum |
| Dil | TypeScript | Tip güvenliği, daha az çalışma zamanı hatası |
| Stil | Tailwind CSS | Tutarlı tasarım sistemi, hızlı geliştirme |
| State Yönetimi | Zustand | Sıfır boilerplate, TypeScript-first, küçük bundle |
| Sürükle ve Bırak | @dnd-kit/core + @dnd-kit/sortable | Aktif bakım, touch desteği, erişilebilirlik |
| Veri Kalıcılığı | localStorage | Backend gerektirmez, offline çalışır |
| Deploy | Vercel | Next.js için optimize, zero-config CI/CD |

---

## Proje Yapısı

```
src/
├── app/
│   ├── page.tsx                  # Landing page
│   ├── auth/page.tsx             # Giriş ve kayıt
│   ├── dashboard/page.tsx        # Board listesi ve istatistikler
│   └── board/[id]/page.tsx       # Kanban tahtası — DnD mantığı burada
├── components/
│   ├── kanban/
│   │   ├── KanbanCard.tsx        # Sürüklenebilir kart
│   │   ├── KanbanColumn.tsx      # Sütun (droppable + sortable)
│   │   ├── CardModal.tsx         # Kart detay ve oluşturma modalı
│   │   └── ActivityPanel.tsx     # Aktivite geçmişi paneli
│   └── ui/
│       ├── Button.tsx
│       └── Modal.tsx
├── store/
│   ├── authStore.ts              # Zustand — kullanıcı state'i
│   └── boardStore.ts             # Zustand — board, column, card, activity state'i
└── lib/
    ├── types.ts                  # TypeScript arayüzleri
    ├── storage.ts                # localStorage soyutlama katmanı
    ├── utils.ts                  # Yardımcı fonksiyonlar
    └── seed.ts                   # Demo hesap verisi
```

---

## Kurulum

### Gereksinimler

- Node.js 18 veya üzeri
- npm

### Adımlar

```bash
# Repoyu klonla
git clone https://github.com/usmancns/taskflow.git
cd taskflow

# Bağımlılıkları yükle
npm install

# Geliştirme sunucusunu başlat
npm run dev
```

Uygulama `http://localhost:3000` adresinde çalışır.

```bash
# Production build
npm run build
npm start
```

---

## Mimari Kararlar

### Sürükle ve Bırak — dnd-kit

`react-beautiful-dnd` yerine `@dnd-kit` tercih edildi. Temel sebepler:

- `react-beautiful-dnd` deprecated durumdadır, aktif geliştirmesi durmuştur
- dnd-kit touch ve pointer sensör desteği ile mobil uyumludur
- Erişilebilirlik (ARIA) built-in olarak gelir
- Modüler yapısı sayesinde sadece kullanılan parçalar import edilir

### State Yönetimi — Zustand

Redux yerine Zustand seçildi çünkü:

- Sıfır boilerplate — action, reducer, selector yazmak gerekmez
- TypeScript ile doğrudan çalışır
- Paket boyutu yaklaşık 8 KB'dır
- `authStore` ve `boardStore` olarak sorumluluklar ayrıldı

### Veri Kalıcılığı — localStorage

- Backend kurulumu gerektirmez, demo ve prototip için idealdir
- `storage.ts` soyutlama katmanı sayesinde ileride Firebase veya Supabase'e geçiş yapılabilir
- `bulkSaveCards` fonksiyonu ile sürükleme sonrası atomik kayıt sağlanır

### Optimistik UI

`handleDragOver` ile kart sürüklenirken state anında güncellenir, kullanıcı gecikme hissetmez. `handleDragEnd` tetiklendiğinde `bulkSaveCards` ile localStorage'a atomik kayıt yapılır ve aktivite logu oluşturulur.

---

## Değerlendirme Kriteri Karşılama

| Kriter | Durum | Açıklama |
|--------|-------|----------|
| Sürükle ve bırakın sorunsuz çalışması | Karşılandı | dnd-kit, optimistik UI, sütunlar arası geçiş |
| Görsel ipuçları ve doğru sıralama | Karşılandı | DragOverlay, isOver vurgusu, ghost kart |
| Veri kaydedilmesi | Karşılandı | localStorage, bulkSaveCards ile atomik kayıt |
| Sıralama sayfa yenilemesinde korunması | Karşılandı | order alanı ve localStorage kombinasyonu |
| Veri modelinin tutarlılığı | Karşılandı | Board > Column > Card hiyerarşisi |
| Kütüphane seçiminin bilinçli yapılması | Karşılandı | dnd-kit ve Zustand seçimi yukarıda açıklandı |
| Mobil kullanılabilirlik | Karşılandı | Dikey yığılma, touch sensör (delay: 200ms) |
| Kod kalitesi ve mimari tutarlılık | Karşılandı | TypeScript, Zustand, storage soyutlama katmanı |

---

## Geliştirici

**Osman Cingöz**
Koç Sistem Staj Programı — 2026

*Bu proje Koç Sistem staj başvuru süreci kapsamında geliştirilmiştir.*
