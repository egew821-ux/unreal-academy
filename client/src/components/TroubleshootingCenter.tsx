import { useMemo, useState } from "react";
import { ArrowRight, Bug, CheckCircle2, ChevronDown, ExternalLink, Search, Wrench } from "lucide-react";

type TroubleshootingItem = {
  id: string;
  title: string;
  category: string;
  symptom: string;
  causes: string[];
  checks: string[];
  fix: string[];
  lessonId: string;
  lessonTitle: string;
  source: { label: string; url: string };
};

const issues: TroubleshootingItem[] = [
  {
    id: "blueprint-compile",
    title: "Blueprint derlenmiyor (Compile failed)",
    category: "Blueprint Errors",
    symptom: "Compile düğmesine bastığında kırmızı hata işaretleri kalıyor veya Blueprint kullanılamaz durumda görünüyor.",
    causes: ["Eksik bir referans veya geçersiz node bağlantısı", "Değişken türü ile bağlanan pin türünün uyuşmaması", "Silinmiş bir asset'e kalan referans"],
    checks: ["Compiler Results panelindeki ilk kırmızı hatayı bul", "Hatalı node üzerindeki kırmızı işareti aç", "Değişken ve pin türlerini karşılaştır"],
    fix: ["İlk hatayı düzeltmeden sonraki uyarılara geçme", "Kırık referansı yeniden seç veya bağlantıyı kaldır", "Compile sonrası Save All yapıp PIE içinde tekrar test et"],
    lessonId: "blueprint-intro",
    lessonTitle: "Blueprint nedir?",
    source: { label: "Epic Games · Blueprint Visual Scripting", url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/blueprint-visual-scripting" },
  },
  {
    id: "enhanced-input",
    title: "Enhanced Input event'i çalışmıyor",
    category: "Blueprint Errors",
    symptom: "Input Action oluşturulmuş olmasına rağmen tuşa basınca karakter veya etkileşim tepki vermiyor.",
    causes: ["Input Mapping Context local player'a eklenmemiş olabilir", "Action asset'i Mapping Context'e bağlanmamış olabilir", "Doğru Player Controller veya Pawn üzerinde test yapılmıyor olabilir"],
    checks: ["Input Action'ın Mapping Context içinde bulunduğunu kontrol et", "BeginPlay'de Add Mapping Context çağrısını doğrula", "PIE ayarlarında doğru oyuncu instance'ını kullandığını kontrol et"],
    fix: ["Enhanced Input Local Player Subsystem üzerinden context ekle", "Action event'inde Started/Triggered/Completed durumunu amaca göre seç", "Önce Print String ile event'in gerçekten tetiklenip tetiklenmediğini ayır"],
    lessonId: "input",
    lessonTitle: "Enhanced Input ile oyuncu kontrolü",
    source: { label: "Epic Games · Enhanced Input", url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/enhanced-input-in-unreal-engine" },
  },
  {
    id: "widget-not-visible",
    title: "Widget oluşturuluyor ama ekranda görünmüyor",
    category: "UI Errors",
    symptom: "Widget Blueprint oluşturuluyor fakat oyun ekranında HUD veya menü görünmüyor.",
    causes: ["Create Widget sonucu Add to Viewport ile eklenmemiş olabilir", "Widget görünürlük veya ZOrder ayarı sorunlu olabilir", "Widget bir Player Controller sahibi olmadan oluşturulmuş olabilir"],
    checks: ["Create Widget ile dönen instance'ın geçerli olduğunu kontrol et", "Add to Viewport veya Add to Player Screen çağrısını doğrula", "Canvas/Overlay içindeki child widget görünürlüğünü kontrol et"],
    fix: ["Widget'ı genellikle BeginPlay sonrası Create Widget → Add to Viewport akışıyla ekle", "Gerekirse Owning Player pinine Player Controller bağla", "UI değerlerini önce sabit bir test değeriyle görünür hale getir"],
    lessonId: "ui",
    lessonTitle: "UMG ile temel kullanıcı arayüzü",
    source: { label: "Epic Games · UMG UI Designer", url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/umg-ui-designer" },
  },
  {
    id: "nanite-asset",
    title: "Nanite mesh beklenen kaliteyi vermiyor",
    category: "Rendering Errors",
    symptom: "Nanite etkin olmasına rağmen mesh kayboluyor, detay seviyesi beklenenden düşük kalıyor veya asset doğru görünmüyor.",
    causes: ["Mesh Nanite gereksinimleriyle uyumlu olmayabilir", "Import veya material özellikleri Nanite davranışını sınırlıyor olabilir", "Bounds/culling veya platform ayarları sonucu etkiliyor olabilir"],
    checks: ["Static Mesh Editor içinde Nanite etkinliğini kontrol et", "Mesh’in collision ve material ayarlarını ayrı test et", "Viewport Nanite görselleştirme modlarıyla davranışı karşılaştır"],
    fix: ["Nanite Settings üzerinden asset’i yeniden oluşturmayı dene", "Sorunun mesh mi material mi olduğunu basit material ile ayır", "Hedef platformun Nanite desteğini ve scalability ayarlarını doğrula"],
    lessonId: "optimization",
    lessonTitle: "Profiling ve performans temelleri",
    source: { label: "Epic Games · Nanite Virtualized Geometry", url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/nanite-virtualized-geometry-in-unreal-engine" },
  },
  {
    id: "lumen-dark",
    title: "Lumen sahnesi karanlık veya aşırı parlak",
    category: "Lighting Errors",
    symptom: "Sahne beklenmedik biçimde karanlık, patlamış veya ışık değişikliklerine geç tepki veriyor.",
    causes: ["Exposure ve auto exposure ışık yoğunluğunu maskeliyor olabilir", "Lumen ve project rendering ayarları uyumsuz olabilir", "Işıkların mobility veya reflection ayarları beklenen sonucu vermiyor olabilir"],
    checks: ["Post Process Volume içindeki exposure ayarlarını incele", "Project Settings → Rendering içinde Lumen ayarlarını doğrula", "Directional Light, Sky Light ve Sky Atmosphere katkılarını ayrı test et"],
    fix: ["Önce exposure'ı kontrol ederek gerçek ışık yoğunluğunu değerlendir", "Tek bir referans ışıkla sahneyi kalibre et", "Aynı sahneyi sabit exposure ile önce/sonra karşılaştır"],
    lessonId: "lighting",
    lessonTitle: "Lighting ve Lumen temelleri",
    source: { label: "Epic Games · Lumen Global Illumination", url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/lumen-global-illumination-and-reflections-in-unreal-engine" },
  },
  {
    id: "animation-state",
    title: "Animation Blueprint state değiştirilmiyor",
    category: "Animation Errors",
    symptom: "Karakter hareket ediyor ancak Idle/Walk/Run geçişi gerçekleşmiyor veya yanlış animasyon oynuyor.",
    causes: ["Speed gibi değişken her frame güncellenmiyor olabilir", "State transition rule yanlış veya hiç bağlanmamış olabilir", "Animasyonun hedef Skeleton ile uyumu olmayabilir"],
    checks: ["AnimBP Event Graph içinde Speed değerini izle", "State Machine transition rule koşullarını aç", "Preview Mesh ve Skeleton uyumunu doğrula"],
    fix: ["Velocity uzunluğunu Speed değişkenine güvenilir şekilde aktar", "Geçişleri tek bir net koşulla başlat ve eşik değerini test et", "Gerekirse Retarget edilmiş animasyonla uyumluluğu kontrol et"],
    lessonId: "animation",
    lessonTitle: "Animation Blueprint'e giriş",
    source: { label: "Epic Games · Animation Blueprints", url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-blueprints-in-unreal-engine" },
  },
  {
    id: "ai-no-move",
    title: "AI Move To ile hareket etmiyor",
    category: "AI Errors",
    symptom: "AI Controller çalışıyor gibi görünmesine rağmen NPC hedefe gitmiyor veya Behavior Tree ilerlemiyor.",
    causes: ["NavMesh yok veya yürünebilir alanı kapsamıyor olabilir", "AI Controller/Pawn bağlantısı eksik olabilir", "Blackboard hedef anahtarı boş veya yanlış türde olabilir"],
    checks: ["'P' ile Navigation Mesh görünümünü kontrol et", "AI Controller'ın Pawn'a sahip olduğunu doğrula", "Blackboard key değerinin gerçekten set edildiğini izle"],
    fix: ["NavMeshBoundsVolume alanını sahnenin tamamını kapsayacak şekilde ayarla", "Behavior Tree çalışmadan önce hedef key'i güvenilir bir event ile doldur", "Move To task'ında doğru Blackboard key'i seç"],
    lessonId: "ai",
    lessonTitle: "AI Perception ve Behavior Tree",
    source: { label: "Epic Games · Behavior Tree", url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/behavior-tree-in-unreal-engine" },
  },
  {
    id: "niagara-invisible",
    title: "Niagara parçacıkları görünmüyor",
    category: "VFX Errors",
    symptom: "Niagara System sahneye ekleniyor fakat parçacıklar görünmüyor veya aniden kayboluyor.",
    causes: ["Emitter spawn değeri veya lifetime sıfır olabilir", "Bounds parçacıkların bulunduğu alanı kapsamıyor olabilir", "Sprite material ve renderer ayarları uyumsuz olabilir"],
    checks: ["Emitter Spawn ve Particle Spawn modüllerini incele", "System Bounds ayarını kontrol et", "Renderer ve material bağlantısını doğrula"],
    fix: ["Önce basit bir sprite renderer ve sabit renk ile test et", "Bounds'ı kontrollü biçimde genişlet", "Spawn rate ve lifetime değerlerini Preview içinde gözlemle"],
    lessonId: "niagara",
    lessonTitle: "Niagara ile parçacık efektleri",
    source: { label: "Epic Games · Niagara Overview", url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/overview-of-niagara-effects-for-unreal-engine" },
  },
  {
    id: "save-slot",
    title: "Save Game verisi yüklenmiyor",
    category: "Gameplay Errors",
    symptom: "Kayıt işlemi çağrılıyor ancak oyun yeniden açıldığında değerler varsayılana dönüyor.",
    causes: ["Save Game to Slot ve Load Game from Slot farklı slot adı kullanıyor olabilir", "Kayıt varlığı oluşturulmadan değişken yazılmaya çalışılıyor olabilir", "Does Save Game Exist kontrolü yapılmıyor olabilir"],
    checks: ["Slot Name değerini tüm akışta karşılaştır", "Save Game Object içindeki değişkenlerin doğru olduğundan emin ol", "Kayıt dosyasının varlığını yüklemeden önce kontrol et"],
    fix: ["Slot adını tek bir sabit veya merkezi değişken olarak kullan", "Create Save Game Object → değerleri ata → Save Game to Slot akışını koru", "Yükleme başarısız olduğunda güvenli varsayılan durum üret"],
    lessonId: "save",
    lessonTitle: "Save Game ile ilerleme kaydı",
    source: { label: "Epic Games · Saving and Loading Your Game", url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/saving-and-loading-your-game-in-unreal-engine" },
  },
  {
    id: "packaging-map",
    title: "Paketlenen oyun yanlış haritayı açıyor",
    category: "Packaging Errors",
    symptom: "Editor içinde doğru level açılıyor ancak paketlenmiş build boş veya farklı bir haritayla başlıyor.",
    causes: ["Game Default Map ayarlanmamış olabilir", "Level cooking listesine dahil edilmemiş olabilir", "Packaging konfigürasyonu Development/Shipping beklentisiyle uyuşmuyor olabilir"],
    checks: ["Project Settings → Maps & Modes değerlerini kontrol et", "Packaging ayarlarında map listesini incele", "Paket çıktısındaki log dosyasını kontrol et"],
    fix: ["Game Default Map ve Editor Startup Map değerlerini bilinçli şekilde ayarla", "Gerekli haritaları cooking listesine ekle", "Temiz bir klasöre yeniden package edip sonucu test et"],
    lessonId: "packaging",
    lessonTitle: "Packaging ve platform ayarları",
    source: { label: "Epic Games · Packaging Projects", url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/packaging-unreal-engine-projects-for-distribution" },
  },
];

const categories = ["Tümü", ...Array.from(new Set(issues.map(issue => issue.category)))];

export function TroubleshootingCenter({ onOpenLesson }: { onOpenLesson: (lessonId: string) => void }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Tümü");
  const [selectedId, setSelectedId] = useState(issues[0].id);
  const selected = issues.find(issue => issue.id === selectedId) ?? issues[0];
  const filtered = useMemo(() => issues.filter(issue => {
    const text = `${issue.title} ${issue.category} ${issue.symptom} ${issue.causes.join(" ")}`.toLowerCase();
    return (category === "Tümü" || issue.category === category) && text.includes(query.trim().toLowerCase());
  }), [category, query]);

  return <section className="panel troubleshooting-section" id="troubleshooting"><div className="section-heading"><div><p className="eyebrow">TROUBLESHOOTING CENTER</p><h2>Hata çözüm merkezi</h2><p className="section-subtitle">Belirtiyi ara, nedeni ayır, doğru Unreal Engine kontrolünü uygula.</p></div><Wrench size={18} /></div><div className="troubleshooting-toolbar"><label className="troubleshooting-search"><Search size={15} /><span className="visually-hidden">Hata ara</span><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Örn. input çalışmıyor, AI hareket etmiyor..." /></label><div className="troubleshooting-filters" aria-label="Hata kategorileri">{categories.map(item => <button key={item} className={category === item ? "selected" : ""} onClick={() => setCategory(item)}>{item}</button>)}</div></div><div className="troubleshooting-layout"><div className="issue-list" aria-label="Hata sonuçları">{filtered.length ? filtered.map(issue => <button key={issue.id} className={`issue-row ${issue.id === selected.id ? "selected" : ""}`} onClick={() => setSelectedId(issue.id)}><span className="issue-icon"><Bug size={15} /></span><span><b>{issue.title}</b><small>{issue.category}</small></span><ChevronDown size={14} /></button>) : <p className="issue-empty">Bu aramayla eşleşen hata bulunamadı. Belirtiyi daha kısa yazmayı dene.</p>}</div><article className="issue-detail"><div className="issue-detail-top"><span className="node-badge">{selected.category}</span><span className="issue-status"><CheckCircle2 size={13} /> Uygulanabilir rehber</span></div><h3>{selected.title}</h3><p className="issue-symptom">{selected.symptom}</p><div className="issue-columns"><div><h4>Olası nedenler</h4><ul>{selected.causes.map(cause => <li key={cause}>{cause}</li>)}</ul></div><div><h4>Önce bunları kontrol et</h4><ul>{selected.checks.map(check => <li key={check}>{check}</li>)}</ul></div></div><div className="issue-fix"><h4>Adım adım çözüm</h4><ol>{selected.fix.map(step => <li key={step}>{step}</li>)}</ol></div><div className="issue-footer"><button className="text-button" onClick={() => onOpenLesson(selected.lessonId)}>İlgili dersi aç: {selected.lessonTitle} <ArrowRight size={14} /></button><a href={selected.source.url} target="_blank" rel="noreferrer">Epic Games kaynağı <ExternalLink size={13} /></a></div></article></div></section>;
}
