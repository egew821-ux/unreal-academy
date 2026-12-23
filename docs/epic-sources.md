# Unreal Academy — Epic Games kaynak doğrulaması

Bu dosya, Unreal Academy müfredatındaki ana teknik iddiaların Epic Games’in resmî Documentation ve Learning içerikleriyle eşlemesini tutar. Ders içerikleri Türkçe anlatılır; ürün ve node adları Epic’teki İngilizce adlarıyla korunur.

> Kaynakların sürüm notları değişebilir. Uygulama dersleri UE5 akışına göre yazılmıştır; sürüme bağlı ayarların ilgili Engine sürümünde yeniden kontrol edilmesi gerekir.

## Temel öğrenme yolları

- [Unreal Engine General Essentials](https://dev.epicgames.com/community/learning/paths/1dd/unreal-engine-general-essentials) — Epic’in 2026’da güncellediği öğrenme yolu; Quickstart, Editor, FBX veri alımı, Materials, Lighting ve üretim temellerini kapsar.
- [Games Essentials for Unreal Engine](https://dev.epicgames.com/community/learning/paths/8rL/games-essentials-for-unreal-engine) — oyun odaklı yol; Editor, Quickstart, Materials, Lighting, Sequencer, Landscape, Blueprint, UMG, Optimization ve Niagara derslerini listeler.

## Doğrulanmış teknik kaynaklar

- [Blueprint Visual Scripting](https://dev.epicgames.com/documentation/en-us/unreal-engine/blueprint-visual-scripting?application_version=4.27) — Blueprint’in Unreal Editor içinde node tabanlı gameplay scripting sistemi olduğunu; Blueprint class, Event Graph, değişkenler, iletişim ve tekrar kullanılabilir akışları açıklar.
- [Unreal Engine 5.0 Release Notes](https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-5.0-release-notes?application_version=5.0) — Lumen’ın dinamik global illumination/reflections yaklaşımını ve ışık değişikliklerine anında tepki verdiğini açıklar; UE5 rendering ve MetaSounds iyileştirmelerini içerir.
- [Unreal Engine 5.2 Release Notes](https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-5.2-release-notes?application_version=5.2) — Enhanced Input için Input Action’ların Blueprint Graph’a taşınmasını, Input Mapping Context ve trigger/modifier akışlarını doğrular.

## Ders eşlemesi

| Ders | Epic dayanağı | Derste doğrulanan ana fikir |
|---|---|---|
| UE5’e hoş geldin | General Essentials, Games Essentials | Proje şablonu, Editor düzeni, Content Drawer, Outliner ve PIE ile ilk doğrulama |
| Viewport kontrolleri | General Essentials / Introduction to Unreal Engine | Viewport navigasyonu, seçili Actor’a odaklanma, transform ve snapping |
| Actor yerleştirme | General Essentials / Quickstart | Actor yerleştirme, transform, Static Mesh ve sahne düzeni |
| Material Editor | General Essentials / Introduction to Materials | PBR yaklaşımı, Material Parent/Instance, Base Color, Metallic, Roughness |
| Lighting ve Lumen | General Essentials / Introduction to Lighting; UE5.0 Release Notes | Light türleri/mobility, dinamik aydınlatma ve Lumen GI/reflections |
| Blueprint | Games Essentials / Blueprint Introduction; Blueprint Visual Scripting | Blueprint class, node/pin/wire, Event Graph, değişken ve akış kontrolü |
| Enhanced Input | UE5.2 Release Notes | Input Action, Input Mapping Context, trigger/modifier ve Blueprint event akışı |
| BeginPlay ve değişkenler | Blueprint Visual Scripting | Event başlangıcı, değişken yaşam döngüsü ve kontrollü başlangıç akışı |
| UMG | Games Essentials / Creating User Interfaces with UMG and Blueprints; UE5.0 Release Notes | Widget Blueprint, Create Widget, Add to Viewport, veri gösterimi ve UI iletişimi |
| Animation Blueprint | General Blueprint/animation öğrenme içerikleri | AnimGraph, State Machine, hareket verisi ve Blend Space ile geçiş |
| Niagara | Games Essentials / Niagara Introduction | System/emitter, spawn/lifetime, material ve parametreleri dışa açma |
| MetaSounds | UE5.0 Release Notes | Node tabanlı ses üretimi, parametreler, modülasyon ve runtime kontrol |
| AI | Games Essentials / Blueprint ve gameplay temelleri | AI Controller, Blackboard, Behavior Tree, Perception ve Move To ilişkisi |
| Save Game | Unreal Engine gameplay/systems dokümantasyon alanı | SaveGame sınıfı, slot’a yazma, varlık kontrolü ve yükleme akışı |
| Packaging | General Essentials / Games Essentials | Maps & Modes, cooking, platform seçimi, Development build ve çıktı doğrulaması |
| Profiling | Games Essentials / Optimization - Examining Tools and Techniques | Ölçüm odaklı yaklaşım; Stat Unit, Unreal Insights ve GPU maliyeti karşılaştırması |

## Ürün içi doğruluk kuralları

1. Ders açmak ilerleme yazmaz.
2. İlerleme yalnızca öğrencinin açıkça **Dersi tamamla** eyleminden sonra `100` olur.
3. Başlangıç state’i bütün derslerde `0`’dır; önceki demo kaydı `v2` anahtarıyla kullanılmaz.
4. Modül yüzdesi ayrı bir sahte sabit değildir; ilgili ders state’inden türetilir.
5. Epic kaynakları ders modalında görünür; dış bağlantılar yeni sekmede açılır.
