# Unreal Academy

Unreal Academy, Türkçe Unreal Engine 5 öğrenme akışı için React, TypeScript ve Vite ile geliştirilen web uygulamasıdır.

## Yerel çalıştırma

```bash
pnpm install
copy .env.example .env
```

PostgreSQL veritabanını çalıştırıp `.env` içindeki `DATABASE_URL` değerini düzenledikten sonra ilk terminalde:

```bash
pnpm db:generate
pnpm db:migrate
pnpm server:dev
```

İkinci terminalde web arayüzünü başlat:

```bash
pnpm dev
```

Google ile giriş için Google OAuth istemci bilgilerini `.env` dosyasına ekle. `BOOTSTRAP_ADMIN_EMAIL` ile eşleşen hesap ilk girişte owner olur. Geliştirme ortamında bu ayar yoksa ilk giriş yapan hesap owner olur; production ortamı owner e-posta ayarı olmadan açılmaz. Veritabanı veya Google OAuth yokken arayüz yerel kayıtlarla çalışır.

## Yerel yönetim paneli

Geliştirme ortamında paneli açmak için `.env.local` dosyasına `VITE_LOCAL_ADMIN=true` ekle. Panel uygulama açılırken görünür; taslaklar ve yerel yayınlar yalnızca bu tarayıcıdaki `localStorage` içinde kalır. Bu ayar production build’inde yetki vermez. Canlı içerik yönetimi için giriş yapmış server rolü gerekir.

## Production container dağıtımı

`.env.production.example` dosyasını `.env.production` olarak kopyala; veritabanı bilgilerini, 32 karakterden uzun rastgele `SESSION_SECRET` değerini, Google OAuth anahtarlarını, HTTPS callback adresini ve `BOOTSTRAP_ADMIN_EMAIL` alanını doldur. Veritabanı URL’sindeki özel karakterleri URL encode et.

Docker Compose ile uygulamayı başlat:

```bash
docker compose --env-file .env.production up --build -d
```

Container başlangıcında Drizzle migration’ları uygulanır; Express API ve Vite `dist` arayüzü aynı origin’den sunulur. Sunucuyu HTTPS reverse proxy arkasında çalıştır ve Google OAuth callback adresini kullandığın alan adına göre ayarla. Owner hesabı, doğrulanmış e-postası `BOOTSTRAP_ADMIN_EMAIL` ile eşleşen Google hesabıyla giriş yaptığında açılır.

## Render dağıtım taslağı

`render.yaml`, uygulama servisini ve kalıcı PostgreSQL veritabanını aynı Frankfurt bölgesinde kuracak Blueprint tanımıdır. Render Dashboard’da **New → Blueprint** üzerinden Git deposunu bağla, servis ve veritabanı planlarının fiyatını gözden geçir ve istenen `BOOTSTRAP_ADMIN_EMAIL`, `GOOGLE_CLIENT_ID` ile `GOOGLE_CLIENT_SECRET` değerlerini gir. Blueprint ilk dağıtımı yapar. Ardından Google OAuth istemcisinde `https://<Render servis adresi>/auth/google/callback` adresini yetkili callback olarak ekle. Uygulama callback adresini Render’ın `RENDER_EXTERNAL_URL` değişkeninden üretir; özel alan adı kullanıldığında `GOOGLE_CALLBACK_URL` ile ezebilirsin.

Dağıtım `/api/health` üzerinden PostgreSQL bağlantısını kontrol eder ve her başlangıçta Drizzle migration’larını çalıştırır. Bu yapılandırma dosyası canlı servis oluşturmaz veya dağıtım başlatmaz. Gerçek hesap girişini etkinleştirmek için Google OAuth bilgileri gerekir.

Kalite komutları:

```bash
pnpm check
pnpm test -- --run
pnpm build
pnpm lint
```

## Şu an uygulamada çalışanlar

- 16 uygulamalı ders, ders durumu, kontrol noktaları, ders notları ve ilerleme özeti
- Blueprint node kataloğu, global arama, etiket ve seviye filtreleri
- Quiz, yanlış yanıtta tekrar önerisi ve en iyi skor kaydı
- Proje görevleri ve kullanıcı notu/test sonucu içeren yerel teslim kanıtı
- Horror Game Developer için 14 aşamalı uygulama yolu
- Server rolüyle korunan içerik yazarlığı, taslak doğrulama ve sürümlü yayın akışı
- Yayınlanmış server dersleri, quizler, projeler, Blueprint node’ları ve hata kayıtlarının öğrenci alanında gösterilmesi
- Quiz doğru cevap anahtarının public içerik sorgusundan çıkarılması ve yanıtın server tarafında kontrol edilmesi
- Etkinlik geçmişi, sekme görünürken çalışan zamanlayıcı, analitik ve JSON yedeği
- Yardım, hata merkezi, gizlilik ve kullanım bilgilendirme ekranları

Öğrenci verisi `localStorage` içinde `unreal-academy-state` anahtarıyla saklanır. Desteklenen veri modeli sürümü 2’dir. Kayıt bozuk JSON içeriyorsa uygulama kurtarma kopyası oluşturmayı dener.

## Üretime geçmeden önce

Backend, PostgreSQL modeli, Google OAuth session, server-side içerik rol kontrolleri ve yerel/uzak ilerleme birleştirme katmanı hazırdır. Gerçek hesap ve cihazlar arası senkron için PostgreSQL ile Google OAuth bilgileri yapılandırılmalıdır. Yetkili adminler içerik taslağı oluşturabilir, doğrulayabilir, yayınlayabilir ve yayınlanmış içeriği öğrenci ekranlarında görebilir.

Quiz cevap anahtarı public içerik sorgusuna dahil edilmez; cevap server endpoint’inde kontrol edilir. Gerçek kullanıcı/cihaz senkronu, OAuth ve yayın ortamı doğrulaması için PostgreSQL, Google OAuth bilgileri ve deployment yapılandırması gerekir.

Unreal Academy, Unreal Engine projesini tarayıcıda çalıştırmaz ve Epic Games’ten bağımsız eğitim ürünü olarak konumlanır.
