import { useMemo, useState } from "react";
import { BookOpen, ExternalLink, Filter, Heart, Search, Wrench } from "lucide-react";

type Resource = { id: string; title: string; description: string; type: string; level: string; tags: string[]; url: string };

const resources: Resource[] = [
  { id: "docs-blueprints", title: "Blueprint Visual Scripting", description: "Blueprint düğümlerini, execution flow mantığını ve görsel scripting yaklaşımını resmi kaynaktan takip et.", type: "Resmî doküman", level: "Temel", tags: ["Blueprint", "Gameplay"], url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/blueprints-visual-scripting-in-unreal-engine" },
  { id: "docs-lyra", title: "Lyra Starter Game", description: "Modüler gameplay, input, UI ve multiplayer mimarisini gerçek bir örnek proje üzerinden incele.", type: "Sample project", level: "İleri", tags: ["Gameplay", "Architecture"], url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/lyra-sample-game-in-unreal-engine" },
  { id: "docs-insights", title: "Unreal Insights", description: "CPU, frame time ve darboğazları ölçmek için profiling oturumlarını nasıl okuyacağını öğren.", type: "Performans", level: "Orta", tags: ["Optimization", "Profiling"], url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-insights-in-unreal-engine" },
  { id: "docs-niagara", title: "Niagara Quick Start", description: "İlk Niagara emitter’ını kur, parametreleri bağla ve VFX üretim akışını doğru temelle başlat.", type: "Resmî doküman", level: "Temel", tags: ["VFX", "Niagara"], url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/ niagara-overview".replace(" ", "") },
  { id: "docs-umg", title: "UMG UI Designer", description: "Widget Blueprint, layout ve runtime UI davranışlarını üretim mantığıyla birleştir.", type: "Resmî doküman", level: "Orta", tags: ["UI", "UMG"], url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/umg-ui-designer-in-unreal-engine" },
  { id: "community-performance", title: "Performance and Profiling Guide", description: "Bir optimizasyon kararını tahminle değil, ölçüm ve karşılaştırmayla vermek için referans rehber.", type: "Üretim rehberi", level: "İleri", tags: ["Optimization", "Profiling"], url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/performance-and-profiling-in-unreal-engine" },
];

const FAVORITES_KEY = "unreal-academy-resource-favorites-v1";
function readFavorites() {
  if (typeof window === "undefined") return [] as string[];
  try { return JSON.parse(window.localStorage.getItem(FAVORITES_KEY) ?? "[]") as string[]; } catch { return []; }
}

export function ResourceLibrary() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("Tümü");
  const [favorites, setFavorites] = useState<string[]>(readFavorites);
  const filters = ["Tümü", "Resmî doküman", "Sample project", "Performans", "Üretim rehberi"];
  const visible = useMemo(() => resources.filter(resource => {
    const matchesFilter = filter === "Tümü" || resource.type === filter;
    const haystack = `${resource.title} ${resource.description} ${resource.tags.join(" ")}`.toLocaleLowerCase("tr-TR");
    return matchesFilter && haystack.includes(query.toLocaleLowerCase("tr-TR"));
  }), [filter, query]);
  const toggleFavorite = (id: string) => {
    const next = favorites.includes(id) ? favorites.filter(item => item !== id) : [...favorites, id];
    setFavorites(next);
    window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
  };

  return <section className="resource-library" id="resource-library" aria-labelledby="resource-library-title">
    <div className="resource-library-heading"><div><p className="eyebrow"><BookOpen size={13} /> ÜRETİM KAYNAKLARI</p><h2 id="resource-library-title">Dersin dışındaki doğru kaynağı bul</h2><p>Rastgele link listesi değil; Unreal üretim akışında gerçekten işine yarayacak seçilmiş referanslar.</p></div><span className="resource-count">{favorites.length} favori</span></div>
    <div className="resource-toolbar"><label className="resource-search"><Search size={15} /><span className="visually-hidden">Kaynak ara</span><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Blueprint, Niagara, profiling..." /></label><div className="resource-filters" role="group" aria-label="Kaynak türü filtresi">{filters.map(item => <button type="button" key={item} className={filter === item ? "is-active" : ""} onClick={() => setFilter(item)}><Filter size={12} /> {item}</button>)}</div></div>
    <div className="resource-grid">{visible.map(resource => { const favorite = favorites.includes(resource.id); return <article className="resource-card" key={resource.id}><div className="resource-card-top"><span className="resource-type"><Wrench size={12} /> {resource.type}</span><button type="button" className={`resource-favorite ${favorite ? "is-active" : ""}`} aria-label={`${resource.title} ${favorite ? "favorilerden çıkar" : "favorilere ekle"}`} onClick={() => toggleFavorite(resource.id)}><Heart size={15} fill={favorite ? "currentColor" : "none"} /></button></div><h3>{resource.title}</h3><p>{resource.description}</p><div className="resource-card-footer"><span>{resource.level} · {resource.tags.join(" · ")}</span><a href={resource.url} target="_blank" rel="noreferrer">Kaynağı aç <ExternalLink size={13} /></a></div></article>; })}</div>
    {!visible.length && <div className="resource-empty"><Search size={18} /> Bu filtreyle kaynak bulunamadı.</div>}
  </section>;
}
