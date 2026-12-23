import { useEffect, useMemo, useState } from "react";
import { BookOpen, Check, ChevronRight, CircleHelp, Filter, Search, Star, Zap } from "lucide-react";
import { trpc } from "@/lib/trpc";

type EncyclopediaNode = { name: string; tr: string; category: string; level: string; description: string; inputs: string[]; outputs: string[]; example: string; mistake: string; related: string };
type NodeRecord = { favorites: string[]; viewed: string[] };

const STORAGE_KEY = "unreal-academy-node-encyclopedia-v1";
const nodes: EncyclopediaNode[] = [
  { name: "Branch", tr: "Koşullu akış", category: "Flow Control", level: "Başlangıç", description: "Boolean Condition değerine göre execution akışını True veya False çıkışına yönlendirir.", inputs: ["Exec", "Condition (Boolean)"], outputs: ["True", "False"], example: "Fener açık mı? True ise kapat, False ise aç.", mistake: "Condition pinine Boolean yerine farklı veri türü bağlamak.", related: "Boolean · Select · Switch on Enum" },
  { name: "Sequence", tr: "Sıralı akış", category: "Flow Control", level: "Başlangıç", description: "Tek bir execution girişini Then 0, Then 1 gibi sıralı çıkışlara ayırır.", inputs: ["Exec"], outputs: ["Then 0..n"], example: "Başlangıçta UI oluştur, ardından oyuncu ayarlarını yükle.", mistake: "Çıkışların asenkron veya paralel çalışacağını varsaymak.", related: "Do Once · Gate · Branch" },
  { name: "For Each Loop", tr: "Liste üzerinde döngü", category: "Flow Control", level: "Başlangıç", description: "Array içindeki her eleman için gövde akışını çalıştırır ve Array Element üretir.", inputs: ["Exec", "Array"], outputs: ["Loop Body", "Array Element", "Completed"], example: "Envanterdeki tüm item’ları UI listesine eklemek.", mistake: "Büyük listelerde pahalı işlemi her frame döngüye koymak.", related: "Array · For Loop · Map" },
  { name: "Event BeginPlay", tr: "Oyun başlangıcı olayı", category: "Events", level: "Başlangıç", description: "Actor oyun dünyasına başladığında tetiklenir; başlangıç değerleri ve referanslar için kullanılır.", inputs: ["Yok"], outputs: ["Exec"], example: "Mapping Context eklemek ve başlangıç UI’ını kurmak.", mistake: "Her frame çalıştığını sanmak veya Compile etmeden test etmek.", related: "Event EndPlay · Construction Script" },
  { name: "Event Tick", tr: "Her frame olayı", category: "Events", level: "Orta", description: "Actor aktifken frame başına çalışabilir; sürekli güncelleme gereken durumlarda dikkatle kullanılmalıdır.", inputs: ["Delta Seconds"], outputs: ["Exec"], example: "Ölçülü bir takip veya zaman tabanlı kontrol yapmak.", mistake: "Her Actor’da gereksiz Tick kullanarak CPU maliyeti oluşturmak.", related: "Timer by Event · Timeline" },
  { name: "Get Player Character", tr: "Oyuncu karakterini al", category: "Actor", level: "Başlangıç", description: "Player Index üzerinden oyuncunun Character referansını döndürür.", inputs: ["Player Index"], outputs: ["Return Value"], example: "Etkileşim Actor’ünden oyuncuya erişmek.", mistake: "Return Value’yu hedef Character sınıfına Cast etmeden özel değişkene erişmek.", related: "Get Player Controller · Cast To" },
  { name: "Cast To", tr: "Sınıfa dönüştür", category: "Actor", level: "Başlangıç", description: "Object referansının hedef sınıfla uyumunu kontrol eder ve tiplenmiş referans sağlar.", inputs: ["Exec", "Object"], outputs: ["As Target", "Cast Failed"], example: "Hit Actor’ı BP_Door sınıfına Cast etmek.", mistake: "Her iletişim için Cast kullanıp sınıflar arasında gereksiz bağımlılık yaratmak.", related: "Blueprint Interface · Is Valid" },
  { name: "Get All Actors of Class", tr: "Sınıfın tüm Actor’larını al", category: "Actor", level: "Orta", description: "Dünyadaki belirli sınıfa ait Actor listesini döndürür; başlangıç veya nadir aramalar için uygundur.", inputs: ["Actor Class"], outputs: ["Out Actors", "Success"], example: "Sahnedeki tüm hedef noktalarını başlangıçta toplamak.", mistake: "Bunu Tick içinde çağırarak her frame dünyayı taramak.", related: "Actor Component · Gameplay Tags" },
  { name: "Line Trace By Channel", tr: "Kanal üzerinden ışın izleme", category: "Collision", level: "Orta", description: "Start ve End arasında tek bir collision channel ışını gönderip ilk çarpışma sonucunu döndürür.", inputs: ["Start", "End", "Trace Channel", "Actors to Ignore"], outputs: ["Return Value", "Out Hit"], example: "Kamera merkezinden kapı veya item etkileşimi aramak.", mistake: "Collision response ayarını ve Out Hit içindeki Actor’ı kontrol etmemek.", related: "Sphere Trace · Break Hit Result" },
  { name: "Break Hit Result", tr: "Çarpışma sonucunu ayır", category: "Collision", level: "Orta", description: "Hit Result struct içindeki Actor, Impact Point, Normal ve Component gibi alanları ayırır.", inputs: ["Hit"], outputs: ["Hit Actor", "Impact Point", "Impact Normal"], example: "Vurulan Actor’ın arayüzünü çağırmak ve yüzey noktasını kullanmak.", mistake: "Return Value başarılı olsa bile Out Hit’in boş olabileceğini göz ardı etmek.", related: "Line Trace · Get Hit Result Under Cursor" },
  { name: "Set [VariableName]", tr: "Değişken ata", category: "Variables", level: "Başlangıç", description: "Bir Blueprint değişkeninin değerini execution akışı içinde günceller.", inputs: ["Exec", "New Value"], outputs: ["Exec"], example: "IsFlashlightOn değerini True yapmak.", mistake: "Get ve Set node’larını karıştırmak veya değeri yanlış instance’ta değiştirmek.", related: "Get · Make Struct · Promote to Variable" },
  { name: "Make Transform", tr: "Transform oluştur", category: "Variables", level: "Başlangıç", description: "Location, Rotation ve Scale bileşenlerinden tek bir Transform struct üretir.", inputs: ["Location", "Rotation", "Scale"], outputs: ["Transform"], example: "Spawn Actor için konum ve dönüş verisi hazırlamak.", mistake: "Dünya ve local transform uzayını karıştırmak.", related: "Break Transform · Combine Transforms" },
  { name: "Timeline", tr: "Zaman çizelgesi", category: "Animation", level: "Orta", description: "Float veya Vector track değerlerini zaman içinde oynatır; kapı, ışık ve kamera geçişlerinde kullanılır.", inputs: ["Play", "Reverse", "Play from Start"], outputs: ["Update", "Finished", "Track Value"], example: "Kapıyı 0’dan 90 dereceye yumuşak döndürmek.", mistake: "Update pinini bağlamamak veya Finished akışını hiç ele almamak.", related: "Lerp · Set Relative Rotation · Curve" },
  { name: "Lerp", tr: "Doğrusal interpolasyon", category: "Math", level: "Başlangıç", description: "Alpha değerine göre A ve B arasında geçiş değeri üretir; Timeline ile sık kullanılır.", inputs: ["A", "B", "Alpha"], outputs: ["Return Value"], example: "Işık yoğunluğunu 0’dan 5000’e yumuşak geçirmek.", mistake: "Alpha’yı 0–1 aralığı dışında kontrolsüz kullanmak.", related: "Lerp (Rotator) · FInterp To · Timeline" },
  { name: "Enhanced Input Action", tr: "Gelişmiş input aksiyonu", category: "Input", level: "Orta", description: "Input Action asset’inin Started, Triggered ve Completed durumlarını Blueprint akışına taşır.", inputs: ["Action Value"], outputs: ["Started", "Triggered", "Completed"], example: "E tuşu ile Interact akışını başlatmak.", mistake: "Input Mapping Context’i local player subsystem’e eklememek.", related: "Input Action · Mapping Context · Player Controller" },
  { name: "Create Widget", tr: "Widget oluştur", category: "UI", level: "Başlangıç", description: "Widget Blueprint instance’ı üretir; görünür olması için Viewport’a eklenmesi gerekir.", inputs: ["Class", "Owning Player"], outputs: ["Return Value"], example: "Sağlık HUD’ını oluşturmak ve Add to Viewport çağırmak.", mistake: "Widget’ı oluşturup Add to Viewport veya Add to Player Screen çağırmamak.", related: "Add to Viewport · Remove from Parent" },
  { name: "Get Blackboard Value as Object", tr: "Blackboard nesnesini al", category: "AI", level: "İleri", description: "Blackboard içindeki Object key değerini okur ve AI hedef referansını döndürür.", inputs: ["Key Name"], outputs: ["Object Value"], example: "AI’nın gördüğü hedef Actor’ı Move To akışına vermek.", mistake: "Key türünü ve Behavior Tree task’ının beklediği adı eşleştirmemek.", related: "Set Blackboard Value · AI Perception" },
  { name: "Set Timer by Event", tr: "Event zamanlayıcı ayarla", category: "Time", level: "Orta", description: "Bir event’i belirli aralıkta veya tek sefer çalıştırır; Tick’e alternatif olabilir.", inputs: ["Event", "Time", "Looping"], outputs: ["Timer Handle"], example: "Her 2 saniyede bir AI devriye kontrolü yapmak.", mistake: "Timer Handle saklamadan aynı event için tekrar tekrar timer kurmak.", related: "Clear and Invalidate Timer by Handle · Delay" },
];
const categories = ["Tümü", ...Array.from(new Set(nodes.map(node => node.category)))];
const fallback: NodeRecord = { favorites: [], viewed: [] };
function readRecord(): NodeRecord { try { return { ...fallback, ...JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}")} as NodeRecord; } catch { return fallback; } }

export function NodeEncyclopedia() {
  const publishedContent = trpc.content.published.useQuery();
  const effectiveNodes = useMemo(() => {
    const record = publishedContent.data?.find(item => item.contentKey === "authoring-nodes");
    if (!record) return nodes;
    try {
      const payload = JSON.parse(record.payload) as { published?: boolean; items?: Array<Partial<EncyclopediaNode>> };
      if (payload.published !== true || !Array.isArray(payload.items)) return nodes;
      return nodes.map(base => {
        const override = payload.items?.find(item => item.name === base.name);
        if (!override || typeof override.description !== "string") return base;
        return { ...base, ...override, inputs: Array.isArray(override.inputs) ? override.inputs.filter((item): item is string => typeof item === "string") : base.inputs, outputs: Array.isArray(override.outputs) ? override.outputs.filter((item): item is string => typeof item === "string") : base.outputs };
      });
    } catch { return nodes; }
  }, [publishedContent.data]);
  const effectiveCategories = useMemo(() => ["Tümü", ...Array.from(new Set(effectiveNodes.map(node => node.category)))], [effectiveNodes]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Tümü");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [selectedName, setSelectedName] = useState(nodes[0].name);
  const [record, setRecord] = useState<NodeRecord>(() => readRecord());
  useEffect(() => {
    const syncNodes = (event: Event) => {
      const remote = (event as CustomEvent<NodeRecord>).detail;
      if (!remote || typeof remote !== "object") return;
      setRecord(current => ({
        favorites: Array.from(new Set([...current.favorites, ...(Array.isArray(remote.favorites) ? remote.favorites.filter((item): item is string => typeof item === "string") : [])])),
        viewed: Array.from(new Set([...current.viewed, ...(Array.isArray(remote.viewed) ? remote.viewed.filter((item): item is string => typeof item === "string") : [])])),
      }));
    };
    window.addEventListener("unreal-academy-nodes-sync", syncNodes);
    return () => window.removeEventListener("unreal-academy-nodes-sync", syncNodes);
  }, []);
  const filtered = useMemo(() => effectiveNodes.filter(node => (category === "Tümü" || node.category === category) && (!onlyFavorites || record.favorites.includes(node.name)) && `${node.name} ${node.tr} ${node.description} ${node.category}`.toLocaleLowerCase("tr-TR").includes(query.toLocaleLowerCase("tr-TR"))), [category, effectiveNodes, onlyFavorites, query, record.favorites]);
  const selected = effectiveNodes.find(node => node.name === selectedName) ?? filtered[0] ?? effectiveNodes[0];
  const favorite = record.favorites.includes(selected.name);
  const viewedPercent = Math.round((record.viewed.length / effectiveNodes.length) * 100);

  useEffect(() => { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(record)); window.dispatchEvent(new CustomEvent("unreal-academy-nodes-updated", { detail: record })); }, [record]);
  useEffect(() => { if (selected && !record.viewed.includes(selected.name)) setRecord(current => ({ ...current, viewed: [...current.viewed, selected.name] })); }, [selected, record.viewed]);
  const toggleFavorite = () => setRecord(current => ({ ...current, favorites: favorite ? current.favorites.filter(name => name !== selected.name) : [...current.favorites, selected.name] }));

  return <section className="panel node-encyclopedia" id="node-encyclopedia">
    <div className="section-heading"><div><p className="eyebrow"><BookOpen size={13} /> BLUEPRINT NODE ENCYCLOPEDIA</p><h2>Node’u bul, mantığını çöz, doğru yerde kullan</h2><p className="section-subtitle">İngilizce node adı, Türkçe açıklama, pinler, kullanım örneği ve yaygın hata tek referans merkezinde.</p></div><div className="encyclopedia-progress"><strong>%{viewedPercent}</strong><span>{record.viewed.length}/{effectiveNodes.length} incelendi</span></div></div>
    <div className="encyclopedia-toolbar"><label className="encyclopedia-search"><Search size={15} /><input aria-label="Blueprint node ara" value={query} onChange={event => setQuery(event.target.value)} placeholder="Node, kategori veya kullanım ara..." /></label><button className={`encyclopedia-favorites ${onlyFavorites ? "selected" : ""}`} onClick={() => setOnlyFavorites(value => !value)}><Star size={14} fill={onlyFavorites ? "currentColor" : "none"} /> Favoriler ({record.favorites.length})</button></div>
    <div className="encyclopedia-categories"><Filter size={13} />{effectiveCategories.map(item => <button key={item} className={category === item ? "selected" : ""} onClick={() => setCategory(item)}>{item}</button>)}</div>
    <div className="encyclopedia-layout"><div className="encyclopedia-list">{filtered.length ? filtered.map(node => <button key={node.name} className={`encyclopedia-item ${selected.name === node.name ? "selected" : ""}`} onClick={() => setSelectedName(node.name)}><span className="encyclopedia-symbol">{record.viewed.includes(node.name) ? <Check size={12} /> : <Zap size={12} />}</span><span><b>{node.name}</b><small>{node.tr} · {node.category}</small></span>{record.favorites.includes(node.name) && <Star size={13} fill="currentColor" />}<ChevronRight size={14} /></button>) : <p className="encyclopedia-empty">Bu filtrelerle eşleşen node bulunamadı.</p>}</div><article className="encyclopedia-detail"><div className="encyclopedia-detail-top"><span>{selected.category}</span><b>{selected.level}</b><button aria-label={`${selected.name} favori durumunu değiştir`} onClick={toggleFavorite}><Star size={16} fill={favorite ? "currentColor" : "none"} /></button></div><h3>{selected.name}</h3><p className="encyclopedia-translation">{selected.tr}</p><p>{selected.description}</p><div className="encyclopedia-specs"><div><small>GİRİŞ PINLERİ</small><b>{selected.inputs.join(" · ")}</b></div><div><small>ÇIKIŞ PINLERİ</small><b>{selected.outputs.join(" · ")}</b></div></div><div className="encyclopedia-example"><strong>Gerçek kullanım</strong><span>{selected.example}</span></div><div className="encyclopedia-mistake"><CircleHelp size={14} /><span><b>Yaygın hata:</b> {selected.mistake}</span></div><div className="encyclopedia-related"><small>İLİŞKİLİ NODE’LAR</small><span>{selected.related}</span></div></article></div>
  </section>;
}
