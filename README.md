# Unreal Academy

> Unreal Engine 5 öğrenimini gerçek üretim disiplinine dönüştüren Türkçe öğrenme ve proje geliştirme platformu.

**Canlı site:** [unreal-acade-69mldebc.manus.space](https://unreal-acade-69mldebc.manus.space)

Unreal Academy, yalnızca ders listesi sunmak yerine öğrenmeyi gerçek bir üretim akışına bağlar. Öğrenci; ders izler, Blueprint pratiği yapar, sprint planlar, proje milestone’ları ilerletir, performans ve kalite kontrolleri uygular ve sonunda portfolyo çıktısını hazırlamaya çalışır.

## Öne çıkan alanlar

- **16 modül, 281 uygulamalı ders:** UE5 temellerinden Blueprint, UI, AI, Niagara, optimizasyon ve yayınlamaya uzanan müfredat.
- **Studio Mode:** Karanlık Koridor, Signal Runner ve Neon Outpost gibi üretim yolları; milestone, sprint, brief ve demo takibi.
- **Creator Review Center:** Oyuncu deneyimi, teknik kalite, sunum ve portfolyo için 12 maddelik yayın öncesi kontrol.
- **Günlük Üretim Komuta Merkezi:** O günün öğren, üret ve doğrula adımlarını takip eden cihaz içi çalışma akışı.
- **Weekly Sprint Planner:** Haftalık odak, çalışma günleri, görevler ve ilerleme yüzdesi.
- **Üretim Kaynakları:** Blueprint, Lyra, Niagara, UMG, Unreal Insights ve profiling kaynaklarını arama, filtreleme ve favorileme.
- **Blueprint Lab ve Node Encyclopedia:** Node arama, teknik açıklamalar, pin sözleşmeleri, örnekler ve uygulama görevleri.
- **Troubleshooting Center:** Unreal Engine hatalarını belirti, neden, kontrol ve çözüm adımlarıyla inceleme.
- **Assessment Center ve Learning Coach:** Yerel assessment geçmişi ve gerçek bir LLM çağrısı yapmayan, şeffaf öğrenme koçu prototipi.
- **Learning Analytics ve Backup Center:** Cihaz içi çalışma verileri, modül görünümü ve JSON yedekleme/geri yükleme.

## Teknoloji

- React 19 + TypeScript
- Vite
- Tailwind CSS v4
- Express + tRPC
- Drizzle ORM + MySQL altyapısı
- Vitest
- pnpm
- Manus OAuth/session ve Webdev deployment

## Yerel geliştirme

```bash
corepack enable
corepack prepare pnpm@10.18.0 --activate
pnpm install --frozen-lockfile
pnpm dev
```

Kontroller:

```bash
pnpm check
pnpm test -- --run
pnpm build
```

Uygulama varsayılan olarak `http://localhost:3000` üzerinde çalışır. Production çalıştırmak için `pnpm build && pnpm start` kullanabilirsin.

## Proje yapısı

- `client/src/pages/Home.tsx` — dashboard shell, navigasyon ve çalışma alanı görünümleri
- `client/src/components/` — Studio, review, planner, analytics, Blueprint ve kaynak bileşenleri
- `client/src/data/` — müfredat ve teknik içerik verileri
- `server/` — Express/tRPC ve authenticated learner state sınırı
- `drizzle/` — veritabanı şeması ve migration’lar
- `public/` — statik route manifest ve public dosyalar

## Veri ve gizlilik

Yerel-first özellikler ilerleme, notlar, sprint görevleri, favoriler ve araç durumlarını cihazın `localStorage` alanında saklar. Uygulama, demo/yerel özellikleri açıkça etiketler; gerçek bir Unreal projesi çalıştırdığını veya yerel yardımcı prototipinin gerçek bir LLM kullandığını iddia etmez. Hassas ortam değişkenleri repository’ye eklenmez.

## Durum

Aktif geliştirme devam ediyor. Platform; içerik derinliği, üretim akışları, öğrenme analitiği ve portfolyo hazırlığı yönünde büyütülmektedir.

## Lisans

Lisans kararı henüz belirlenmedi. Proje sahibi lisans seçimini yaptıktan sonra bu bölüm güncellenecektir.
