# Katkı Rehberi

Unreal Academy, öğrenmeyi gerçek üretim pratikleriyle birleştiren aktif bir projedir. Katkı göndermeden önce değişikliğin hangi öğrenme veya üretim problemini çözdüğünü kısa şekilde tanımla.

## Geliştirme akışı

1. Repository’yi fork et veya bir branch aç.
2. Branch adını amaca göre seç: `feat/resource-library`, `fix/mobile-navigation`, `content/blueprint-input`.
3. Küçük ve anlaşılır commit’ler oluştur.
4. UI değişikliklerinde mobil ve masaüstü görünümü kontrol et.
5. Göndermeden önce şu komutları çalıştır:

```bash
pnpm check
pnpm test -- --run
pnpm build
```

## İçerik ilkeleri

- Teknik terimlerin Türkçe açıklamasını ve orijinal İngilizce karşılığını birlikte ver.
- Gerçek Unreal Engine davranışı ile tarayıcıdaki eğitim prototipini birbirine karıştırma.
- Demo veya local-only özellikleri kullanıcıya açıkça belirt.
- Tekrarlanan, yüzeysel ders metni yerine uygulanabilir görev, test kriteri ve hata senaryosu ekle.
- Kullanıcı ilerlemesini sahte verilerle doldurma.

## Pull request beklentisi

Pull request açıklamasında problemin ne olduğunu, neyin değiştiğini, nasıl test edildiğini ve bilinen sınırlamaları yaz. Görsel değişikliklerde mümkünse masaüstü ve mobil ekran görüntüsü ekle.

## Commit biçimi

Tercih edilen biçim Conventional Commits stilidir:

- `feat:` yeni özellik
- `fix:` hata düzeltmesi
- `content:` ders veya kaynak içeriği
- `refactor:` davranışı değiştirmeyen kod düzenlemesi
- `docs:` dokümantasyon

Gizli anahtarları, `.env` dosyalarını, kullanıcı verilerini veya build çıktısını commit etme.
