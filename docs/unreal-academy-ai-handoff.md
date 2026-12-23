# Unreal Academy — Yapay zekâ devir dokümanı ve geliştirme prompt’u

Bu belge, Unreal Academy projesini başka bir yapay zekâya devretmek için hazırlandı. Projenin ne olduğu, bugüne kadar nelerin yapıldığı, hangi dosyaların önemli olduğu, hangi kuralların korunacağı ve sonraki geliştirmelerin nasıl yapılacağı burada açıklanır.

## 1. Ürün tanımı

Unreal Academy, Türkçe konuşan kullanıcıların Unreal Engine 5 öğrenmesi için geliştirilen gerçek bir eğitim ürünüdür. Amaç yalnızca görsel bir dashboard oluşturmak değildir. Ürün; ders içeriği, gerçek ders tamamlama davranışı, ilerleme takibi, Blueprint uygulamaları, quiz, proje görevleri, teknik hata çözümleri, öğrenme analitiği ve admin içerik yönetimini birlikte sunar.

Ürün şu anda tek kullanıcı ve local-first kullanım için uygundur. Platform OAuth/session altyapısı ve yönetilen veritabanı ile authenticated kullanıcı ilerlemesi de desteklenir.

**Public site:** https://unrealacadem-hjpgxhsv.manus.space

**Son yayınlanan commit:** `824691945d0e17c4e49a550ed4001a029f255b17`

**Son commit mesajı:** `Expand lesson authoring workflow`

## 2. Teknik yığın

- Frontend: React 19
- Dil: TypeScript
- Build: Vite
- Stil: Tailwind CSS v4 ve mevcut kapsamlı `client/src/index.css`
- Backend: Express
- API: tRPC
- ORM: Drizzle ORM
- Veritabanı: MySQL
- Kimlik: Manus OAuth/session altyapısı
- Route yardımcıları: Wouter/uygulama içi navigation
- Test: Vitest
- Paket yöneticisi: pnpm
- Proje yolu: `/home/ubuntu/unrealacademy`
- Branch: `main`

Mevcut mimariyi baştan yazma. React, tRPC, Drizzle, localStorage ve mevcut görsel sistemi koru. Küçük ve orta ölçekli özelliklerde mevcut bileşenleri genişlet.

## 3. Kullanıcı deneyimi ve görsel sistem

Arayüz karanlık teknik bir öğrenme kokpiti olarak tasarlandı.

- Sol tarafta kalıcı navigasyon bulunur.
- Üstte breadcrumb, global arama, bildirim ve profil alanı vardır.
- Ana alan dashboard, dersler, ilerleme, Blueprint Lab, projeler ve yardımcı öğrenme merkezlerinden oluşur.
- Ana marka rengi Blueprint Cyan: `#32D6FF`.
- Tamamlanan işlemlerde yeşil, uyarılarda amber tonları kullanılır.
- Teknik metadata için monospace yazı kullanılır.
- Mobil, tablet ve masaüstü ekranlar hedeflenmiştir.
- Kontrol boyutları dokunmatik kullanım için düzenlenmiştir.
- `prefers-reduced-motion` desteklenir.
- Focus-visible stilleri ve erişilebilir label’lar eklenmiştir.

Önemli kural: `client/src/index.css` dosyasını hiçbir zaman tamamen overwrite etme. Patch veya append kullan. Dosya daha önce yanlışlıkla kısalmıştı ve canonical commit’ten geri yüklendi.

## 4. Ana sayfa ve navigation

Ana sayfa `client/src/pages/Home.tsx` içindedir.

Mevcut ana navigation alanları:

- Genel Bakış
- Eğitimler
- Blueprint Lab
- Projeler
- Sözlük
- Hata Merkezi
- Ayarlar

Çalışan etkileşimler:

- Kaldığın yerden devam et
- Ders açma
- Dersi tamamlama
- İlerleme çubukları
- Modül kartları
- Global arama
- Blueprint node arama ve kategori filtreleme
- Quiz cevaplama
- Proje tamamlama işaretleme
- Not yazma
- Son ziyaret edilen dersler
- Hesap değiştirme
- Bildirim paneli
- Responsive mobil menü
- Ayarlar modalı

Ders açmak ilerlemeyi artırmaz. İlerleme yalnızca kullanıcı açıkça `Dersi tamamla` butonuna bastığında yüzde 100 olur.

## 5. Ders modeli ve dersler

Ders tipi `Home.tsx` içinde bulunur:

```ts
type Lesson = {
  id: string;
  title: string;
  module: string;
  duration: string;
  progress: number;
  accent: string;
  level: string;
  objective: string;
  explanation: string;
  steps: string[];
  tools: string[];
  next: string;
};
```

Mevcut dersler 16 Unreal Engine modülünü kapsar. İçerikte şu başlıklar bulunur:

- Unreal Engine’e giriş
- Viewport kontrolleri
- Actor yerleştirme ve transform
- Material Editor
- Lighting ve Lumen
- Blueprint temelleri
- Enhanced Input
- Event BeginPlay ve değişkenler
- UMG ve kullanıcı arayüzü
- Animation Blueprint
- Niagara
- MetaSounds
- AI Perception ve Behavior Tree
- Save Game
- Packaging
- Profiling ve performans

Ders ID’lerini değiştirme. İlerleme kayıtları bu ID’leri anahtar olarak kullanır.

## 6. Ders modalı ve teknik eğitim akışı

Ders modalı `Home.tsx` içinde render edilir.

Modalda bulunan alanlar:

- Ders başlığı
- Modül
- Seviye
- Süre
- İlerleme
- Öğrenme hedefi
- Genişletilmiş konu özeti
- Konu anlatımı
- Temel kavramlar
- Ön koşullar
- Uygulama workflow’u
- Ders adımları
- Kontrol noktaları
- Mini proje görevi
- Beklenen çıktı
- Teslim ölçütleri
- Yaygın hatalar
- Kullanılan araçlar
- Epic Games teknik kaynakları
- Sonraki ders
- Dersi tamamla butonu

Genişletilmiş içerik `client/src/data/curriculum-content.ts` içindedir. Epic Games kaynakları ders bazında `Home.tsx` içindeki `lessonEvidence` yapısında bulunur.

Teknik terimler Türkçe açıklama ile birlikte orijinal İngilizce adla gösterilmelidir. Örnek: `Branch — Koşul düğümü`, `Event BeginPlay — Oyun başlangıcı olayı`.

## 7. Blueprint Lab ve teknik referans içerikleri

Blueprint Lab’de node arama ve kategori filtreleme vardır.

Kategori örnekleri:

- Flow Control
- Events
- Input
- Variables
- Actor
- Collision
- Animation
- UI
- AI

Node detayında şunlar bulunur:

- İngilizce node adı
- Türkçe açıklama
- Giriş pinleri
- Çıkış pinleri
- Gerçek kullanım örneği
- Sık hata
- Ders bağlantısı

`BlueprintMasterAcademy` ayrı bir öğrenme alanıdır. Konu ilişkileri, alternatifler, yaygın hatalar, performans notları ve Kolay/Orta/İleri görevleri içerir.

`NodeEncyclopedia` daha geniş bir node referans kataloğudur. Favoriler ve görüntüleme ilerlemesi localStorage’da tutulur. Node referansını görüntülemek ders tamamlanması sayılmaz.

## 8. Öğrenme ve proje bileşenleri

Mevcut bileşenler:

- `ProgressDashboard.tsx`
  - Tamamlanan ders
  - Genel ilerleme
  - Sıradaki ders
  - Modül ilerlemesi
  - Öğrencinin ilerleme özeti

- `StudentTools.tsx`
  - Notlar
  - Proje checklist’i
  - Quiz durumu
  - Local-first öğrenci araçları

- `BlueprintChallenges.tsx`
  - Blueprint uygulama görevleri
  - Node bağlantıları
  - Kalıcı local görev durumu

- `BlueprintMasterAcademy.tsx`
  - Seviyeli Blueprint görevleri
  - Topic rehberleri
  - İlişkili node’lar

- `HorrorGameProgram.tsx`
  - First Person Controller
  - Blockout
  - Kapılar ve anahtarlar
  - Fener
  - Evrak ve envanter
  - Atmosfer
  - Korku trigger’ları
  - AI
  - Save ve packaging

- `AssessmentCenter.tsx`
  - 8 soruluk ileri değerlendirme
  - Node tanıma
  - Hata tespiti
  - Blueprint akışları
  - Senaryo soruları
  - Yanlış konu analizi

- `LearningCoach.tsx`
  - Local ve deterministik Türkçe çalışma koçu
  - Ders ilerlemesi, çalışma süresi ve yanlış konulara göre öneri
  - Gerçek LLM çağrısı yapmadığı açıkça belirtilir

- `LearningAnalytics.tsx`
  - Ders tamamlama oranı
  - Çalışma süresi
  - Quiz ve assessment doğruluğu
  - Proje sayısı
  - Son 7 gün aktivitesi
  - Modül ilerlemesi
  - Sıradaki öneri

- `BackupCenter.tsx`
  - `unreal-academy-` ile başlayan localStorage kayıtlarını export eder
  - Versioned JSON envelope kullanır
  - Import sırasında prefix ve schema doğrular
  - Mevcut academy kayıtlarını korur
  - Restore sonrası sayfayı yeniden yükler

- `OptimizationCenter.tsx`
  - Stat Unit
  - Unreal Insights
  - GPU Visualizer
  - Texture/material kontrolü
  - Geometry kontrolü
  - Niagara/audio kontrolü
  - Packaged build doğrulaması

- `TroubleshootingCenter.tsx`
  - Hata arama
  - Kategori filtreleme
  - Belirti
  - Muhtemel neden
  - Kontrol listesi
  - Adım adım çözüm
  - İlişkili ders
  - Epic Games kaynağı

Bu bileşenler gerçek Unreal Engine projesini taramaz veya çalıştırmaz. Kullanıcıya doğru uygulama adımlarını ve doğrulama ölçütlerini öğretir.

## 9. Local-first ve authenticated veri akışı

LocalStorage anahtarlarının başında `unreal-academy-` bulunur.

Önemli anahtarlar:

- `unreal-academy-lesson-progress-v2`
- `unreal-academy-projects-v2`
- `unreal-academy-lesson-notes-v1`
- `unreal-academy-recent-lessons-v1`
- `unreal-academy-quiz-scores-v1`
- `unreal-academy-study-time-v1`
- `unreal-academy-assessment-center-v1`
- `unreal-academy-learning-coach-v1`
- `unreal-academy-blueprint-academy-v1`
- `unreal-academy-horror-program-v1`
- `unreal-academy-optimization-center-v1`
- `unreal-academy-node-encyclopedia-v1`

Authenticated learner sync:

- `learner.getLessonProgress`
- `learner.saveLessonProgress`
- `learner.getState`
- `learner.saveState`

Allowlist state key’leri:

- `quiz`
- `projects`
- `study`
- `notes`
- `recent`
- `assessment`
- `nodes`

Bir kullanıcı giriş yaptığında local ve remote kayıtlar güvenli biçimde birleştirilir. İlerleme için yüksek değer korunur. Projeler union edilir. Bozuk remote JSON local verinin üzerine yazılmaz.

Study timer server’a her saniye istek atmaz. Debounce kullanır.

## 10. OAuth, hesap değiştirme ve admin bootstrap

`auth.me` public query olarak çalışır. Kullanıcı yoksa `null` döner.

Kullanıcı authenticated olduğunda:

- Site kullanıcısı okunur.
- İlk admin bootstrap kuralı kontrol edilir.
- Veritabanında hiç admin yoksa ilk doğrulanmış hesap admin yapılır.
- `users.role` alanı site adminliğini belirler.
- `teamRole` site adminliği olarak kullanılmaz.

Ayarlar modalında `Hesap değiştir` butonu vardır. Buton logout yapar ve OAuth login akışını yeniden başlatır.

Admin yetkileri:

- Admin panelini görüntüleme
- İçerik listesi alma
- İçerik kaydetme
- Kullanıcıları görme
- Kullanıcıya admin verme
- Adminliği kaldırma

Korunan kurallar:

- Son adminin yetkisi kaldırılamaz.
- Kullanıcı kendi adminliğini kaldıramaz.
- Admin endpoint’leri `adminProcedure` ile korunur.
- `ctx.user.role === "admin"` kontrolü yapılır.

## 11. Admin Content Studio

Admin paneli `client/src/components/AdminPanel.tsx` içindedir.

Platform editörü:

- Platform başlığı
- Platform açıklaması
- Platform yayın durumu

Tam ders editörü:

- Ders seçme
- Başlık
- Süre
- Seviye
- Öğrenme hedefi
- Açıklama
- Uygulama adımları
- Kullanılan araçlar
- Override’ları yayınlama
- Seçili override’ı sıfırlama
- Düzenlenen ders sayısı

İçerik anahtarları:

- `academy-overview`
- `lesson-overrides`

`lesson-overrides` payload örneği:

```json
{
  "published": true,
  "lessons": {
    "blueprint-intro": {
      "title": "Blueprint ile ilk gameplay akışın",
      "duration": "30 dk",
      "level": "Başlangıç",
      "objective": "Event Graph mantığını uygulamalı kur.",
      "explanation": "...",
      "steps": [
        "Blueprint Class oluştur.",
        "Event BeginPlay ekle.",
        "Print String ile akışı doğrula."
      ],
      "tools": [
        "Blueprint Class",
        "Event BeginPlay",
        "Print String"
      ]
    }
  }
}
```

Öğrenci public query’si:

- `content.published`

Bu query yalnızca JSON payload içinde `published: true` olan admin içeriklerini döndürür. Home, payload’ı güvenli şekilde doğrular ve yalnızca string/array türündeki alanları uygular.

## 12. Backend dosyaları

### `server/routers.ts`

Önemli router’lar:

- `auth.me`
- `auth.logout`
- `content.published`
- `learner.getLessonProgress`
- `learner.saveLessonProgress`
- `learner.getState`
- `learner.saveState`
- `admin.listContent`
- `admin.saveContent`
- `admin.listUsers`
- `admin.setUserRole`

### `server/db.ts`

Önemli fonksiyonlar:

- `ensureFirstAdmin`
- `getAdminContent`
- `getPublishedContent`
- `upsertAdminContent`
- `getUsersForAdmin`
- `updateUserRoleForAdmin`
- `getLessonProgressForUser`
- `upsertLessonProgressForUser`
- `getLearnerStateForUser`
- `upsertLearnerStateForUser`

### Veritabanı

`drizzle/schema.ts` içinde önemli tablolar:

- `users`
- `learnerLessonProgress`
- `learnerState`
- `adminContent`

Admin migration:

- `drizzle/0003_fantastic_silver_samurai.sql`

## 13. Test ve build durumu

Son doğrulamalar:

- `pnpm check` başarılı
- `pnpm build` başarılı
- `pnpm test -- --run` başarılı
- 8 test dosyası geçti
- 125 test geçti
- `git diff --check` başarılı
- Son commit sonrası çalışma ağacı temiz

Build sırasında görülen uyarılar hata değildir:

- `/api/platform/config.js` için Vite module uyarısı
- Büyük JavaScript chunk uyarısı

Bunlar mevcut build’i başarısız yapmıyor.

## 14. Deployment durumu

Canonical `main` branch son commit’e gönderildi:

```text
824691945d0e17c4e49a550ed4001a029f255b17
```

Son sürüm public olarak yayınlandı:

```text
https://unrealacadem-hjpgxhsv.manus.space
```

Yeni kodu yayınlamak için:

1. `git fetch origin main`
2. `git merge --ff-only origin/main`
3. İlgili testleri çalıştır
4. Commit oluştur
5. `git push origin main`
6. Webdev publish işlemini çalıştır
7. Background publish sonucu `published` olmadan canlı URL iddiasında bulunma

Force push kullanma. `main` history’sini yeniden yazma.

## 15. Henüz tamamlanmamış veya sonraki aşamalar

Bu ürün gelişmiş bir frontend eğitim platformudur. Aşağıdaki alanlar sonraki büyük milestone’lar için uygundur:

1. Admin quiz yazarlığı
   - Soru ekleme
   - Cevap seçenekleri
   - Doğru cevap
   - Açıklama
   - Konu etiketi
   - Yayın durumu

2. Admin proje yazarlığı
   - Proje adı
   - Seviye
   - Görevler
   - Teslim ölçütleri
   - İlişkili dersler

3. Admin Blueprint node yazarlığı
   - Node adı
   - Türkçe açıklama
   - Pinler
   - Örnek
   - Hatalar
   - İlişkili ders

4. Ders kaynak yazarlığı
   - Epic Games kaynak URL’leri
   - Kaynak adı
   - Kaynak tipi
   - Ders bazında kaynak override’ı

5. Ders sürümleme
   - Draft / Review / Published durumları
   - Güncelleyen kullanıcı
   - Yayın tarihi
   - Önceki sürüme dönme

6. Öğrenciye yayımlanan içerik cache invalidation
   - Admin kayıt sonrası public query invalidate
   - Public içerik güncelleme bildirimi

7. Authenticated quiz ve proje kayıtları
   - Mevcut local state sync sınırını quiz soru geçmişine genişletme
   - Proje teslim kanıtlarını account’a bağlama

8. Medya depolama
   - Ders görselleri
   - Blueprint ekran görüntüleri
   - Video linkleri
   - Storage metadata

9. Gerçek satış ürünü hazırlığı
   - Üyelik paketleri
   - Ödeme entegrasyonu
   - Sertifika
   - Organizasyon/ekip hesapları
   - İçerik lisanslama
   - Epic Games marka kullanımının hukukî incelemesi

## 16. Başka yapay zekâya verilecek hazır prompt

Aşağıdaki prompt’u başka bir yapay zekâya doğrudan verebilirsin:

```text
Sen, mevcut bir Unreal Engine 5 eğitim ürünü olan Unreal Academy’nin kıdemli full-stack geliştiricisi olarak çalışacaksın.

PROJE:
- Proje yolu: /home/ubuntu/unrealacademy
- Branch: main
- Public site: https://unrealacadem-hjpgxhsv.manus.space
- Son bilinen commit: 824691945d0e17c4e49a550ed4001a029f255b17
- Ürün dili: Türkçe
- Kullanıcı: Unreal Engine 5 öğrenen başlangıç, orta ve ileri seviye kişiler

TEKNİK MİMARİ:
- React 19 + TypeScript + Vite
- Tailwind CSS v4 ve client/src/index.css
- Express + tRPC
- Drizzle ORM + MySQL
- Manus OAuth/session
- Vitest
- pnpm

ÖNEMLİ DOSYALAR:
- client/src/pages/Home.tsx: Ana dashboard, Lesson modeli, ders modalı, ilerleme, arama ve navigation
- client/src/components/AdminPanel.tsx: Admin Content Studio, kullanıcı rolleri ve ders yazarlığı
- client/src/components/ProgressDashboard.tsx: Öğrenci ilerleme dashboard’u
- client/src/components/StudentTools.tsx: Not, quiz ve proje araçları
- client/src/components/BlueprintMasterAcademy.tsx: Blueprint eğitimleri
- client/src/components/HorrorGameProgram.tsx: Horror Game Developer programı
- client/src/components/AssessmentCenter.tsx: İleri değerlendirme sistemi
- client/src/components/LearningAnalytics.tsx: Öğrenme analitiği
- client/src/components/BackupCenter.tsx: JSON export/import
- client/src/components/OptimizationCenter.tsx: UE5 performans çalışma akışı
- client/src/components/NodeEncyclopedia.tsx: Blueprint node referansı
- client/src/components/TroubleshootingCenter.tsx: Hata çözüm merkezi
- client/src/data/curriculum-content.ts: Genişletilmiş ders içerikleri
- server/routers.ts: tRPC router’ları
- server/db.ts: Drizzle/MySQL sorguları
- drizzle/schema.ts: Veritabanı modelleri
- client/src/index.css: Tüm responsive ve admin stilleri
- requirements.md: Ürün gereksinimleri
- architecture.md: Mimari ve tasarım dokümanı

MEVCUT ÖZELLİKLER:
- Dark responsive learning dashboard
- Genel Bakış, Eğitimler, Blueprint Lab, Projeler, Sözlük ve Hata Merkezi navigation’ı
- Ders açma ve modal detayları
- Ders açınca ilerleme artmaması
- Yalnızca “Dersi tamamla” butonuyla yüzde 100 ilerleme
- LocalStorage local-first ilerleme
- Authenticated kullanıcı için server-backed ders ilerlemesi
- Quiz ve cevap açıklamaları
- Proje checklist’i
- Global arama
- Blueprint node arama ve filtreleme
- Blueprint Master Academy
- Horror Game Developer programı
- Assessment Center
- Local Learning Coach
- Learning Analytics
- JSON Backup Center
- Optimization Center
- Blueprint Node Encyclopedia
- Troubleshooting Center
- Epic Games kaynak bağlantıları
- Hesap değiştirme butonu
- İlk authenticated hesabı admin yapan bootstrap kuralı
- Admin kullanıcı/rol yönetimi
- Admin Content Studio

MEVCUT ADMIN DERS YAZARLIĞI:
Admin panelinde şu alanlar düzenlenebilir:
- Ders başlığı
- Süre
- Seviye
- Öğrenme hedefi
- Ders açıklaması
- Uygulama adımları
- Kullanılan araçlar
- Ders override’larını yayınlama veya taslakta tutma
- Seçili override’ı sıfırlama

Admin içerik anahtarları:
- academy-overview
- lesson-overrides

Public içerik endpoint’i:
- content.published

Admin endpoint’leri:
- admin.listContent
- admin.saveContent
- admin.listUsers
- admin.setUserRole

KORUNMASI GEREKEN KURALLAR:
1. Mevcut mimariyi rewrite etme.
2. Ders ID’lerini değiştirme.
3. Ders açılınca ilerlemeyi artırma.
4. İlerlemeyi yalnızca açık tamamlama eyleminde artır.
5. Teknik terimleri Türkçe açıklama ve İngilizce özgün adla göster.
6. Epic Games kaynaklarını teknik doğruluk için kullan.
7. LocalStorage kayıt anahtarlarını geriye dönük uyumlu tut.
8. Bozuk admin payload’ı öğrencinin temel içeriğini bozmamalı.
9. Taslak içerik öğrenciye gösterilmemeli.
10. adminProcedure ve site role kontrolünü koru.
11. Son adminin adminliğini kaldırma ve kişinin kendi adminliğini kaldırmasını engelle.
12. index.css dosyasını tamamen overwrite etme; patch veya append kullan.
13. Responsive düzeni 390x844, 768x1024 ve 1440x900 için koru.
14. Her büyük değişiklikten sonra pnpm check, pnpm build, pnpm test -- --run ve git diff --check çalıştır.
15. Main branch’e push etmeden önce git fetch origin main ve git merge --ff-only origin/main çalıştır.
16. Force push yapma.
17. Public publish sonucu başarılı olmadan canlı sürüm iddiasında bulunma.

SONRAKİ ÖNERİLEN MİLestone:
Admin Content Studio’yu quiz, proje ve Blueprint node yazarlığı ile genişlet.

Bu milestone’da:
- admin quiz soru bankası oluşturma
- soru, seçenekler, doğru cevap, açıklama, konu ve ilişkili ders alanları
- admin proje görevleri oluşturma
- proje adı, seviye, görev listesi, teslim ölçütleri ve ilişkili dersler
- admin Blueprint node içerikleri
- node adı, Türkçe açıklama, input/output pinleri, gerçek kullanım, yaygın hata ve ilişkili ders
- her içerik türü için published boolean
- public içerik query’lerinin yalnızca published kayıtları döndürmesi
- Home içindeki quick quiz, AssessmentCenter, StudentTools, BlueprintMasterAcademy ve NodeEncyclopedia’nın yayınlanmış içerikleri kullanması
- bozuk payload için güvenli fallback
- mevcut localStorage ve authenticated learner state kayıtlarının bozulmaması

ÇALIŞMA ŞEKLİ:
- Önce requirements.md, architecture.md ve ilgili kaynak dosyalarını oku.
- Sonra mevcut kod sözleşmelerini çıkar.
- Küçük ama birbirini tamamlayan birden fazla dosya değişikliği yap.
- Gereksiz bağımlılık ekleme.
- TypeScript tiplerini açık yaz.
- Public ve admin içerik ayrımını koru.
- UI metinlerini Türkçe yaz.
- Kullanıcıya her aşamada ne yaptığını teknik olmayan dille açıkla.
- Test sonucu vermeden “tamamlandı” deme.
- Kullanıcı “sonraki aşamaya geç” derse rutin küçük onay istemeden devam et.
```

## 17. Devralan yapay zekâ için ilk işlem sırası

1. `/home/ubuntu/unrealacademy` klasörünü aç.
2. `git status --short --branch` çalıştır.
3. `requirements.md` ve `architecture.md` dosyalarını oku.
4. `Home.tsx`, `AdminPanel.tsx`, `server/routers.ts`, `server/db.ts` ve `drizzle/schema.ts` dosyalarını incele.
5. `pnpm check` çalıştır.
6. Mevcut public sürüm ile local çalışma ağacının aynı commit’te olduğunu kontrol et.
7. Yukarıdaki quiz, proje ve Blueprint node authoring milestone’undan başla.
8. Her yeni içerik türü için payload şeması ve fallback davranışı tanımla.
9. Önce test edilebilir backend/public query katmanını yaz.
10. Sonra admin UI ve öğrenci UI entegrasyonunu yap.
11. Responsive kontrol yap.
12. Test, build ve publish akışını tamamla.
