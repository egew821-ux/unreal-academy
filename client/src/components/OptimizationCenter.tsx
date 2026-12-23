import { useEffect, useMemo, useState } from "react";
import { Activity, Check, ChevronRight, Gauge, Save, Target } from "lucide-react";

type OptimizationTask = { id: string; title: string; tool: string; purpose: string; action: string; verify: string };
type OptimizationState = { checks: string[]; baseline: string; result: string; notes: string };

const STORAGE_KEY = "unreal-academy-optimization-center-v1";
const tasks: OptimizationTask[] = [
  { id: "baseline", title: "Tekrarlanabilir baseline oluştur", tool: "Test senaryosu", purpose: "Aynı kamera, çözünürlük ve oyun akışı olmadan ölçümleri karşılaştırmak yanıltıcıdır.", action: "30 saniyelik sabit bir test rotası seç; harita, platform ve Scalability ayarını not et.", verify: "Aynı senaryo en az iki kez benzer sonuç veriyor." },
  { id: "stat-unit", title: "CPU / GPU ayrımını ölç", tool: "Stat Unit", purpose: "Frame time maliyetinin Game, Draw veya GPU tarafında yoğunlaşıp yoğunlaşmadığını bul.", action: "PIE içinde Stat Unit çalıştır ve Game, Draw, GPU, Frame değerlerini baseline alanına yaz.", verify: "En pahalı tarafı tahmin etmek yerine ölçümle söyleyebiliyorsun." },
  { id: "insights", title: "CPU izini incele", tool: "Unreal Insights", purpose: "Pahalı fonksiyon, tick veya asset yükleme anını zaman çizelgesinde gör.", action: "Aynı senaryoda trace al; spike’ın hangi thread ve bölgeden geldiğini işaretle.", verify: "Bir darboğaz için ölçülebilir bir hipotez yazdın." },
  { id: "gpu", title: "GPU maliyetini ayrıştır", tool: "GPU Visualizer", purpose: "Shadow, Lumen, Nanite, post-process ve translucency maliyetlerini ayır.", action: "GPU Visualizer aç; en pahalı pass’i bul ve tek bir ayarı kontrollü değiştir.", verify: "Görüntü kalitesi ile frame-time değişimini birlikte kaydettin." },
  { id: "textures", title: "Texture ve material maliyetini kontrol et", tool: "Texture Streaming / Material", purpose: "Gereksiz çözünürlük ve pahalı material instruction sayısı bellek/GPU baskısı oluşturabilir.", action: "Texture kullanımını ve material instance parametrelerini hedef platforma göre incele.", verify: "Sadece kaliteyi düşürmek yerine kullanım amacına göre karar verdin." },
  { id: "geometry", title: "Mesh ve visibility optimizasyonu yap", tool: "Nanite / Cull / HLOD", purpose: "Sahnede görünmeyen veya uzakta gereksiz çizilen geometriyi azalt.", action: "Occlusion, cull distance, HLOD ve Nanite uygunluğunu sahne bağlamında karşılaştır.", verify: "Değişiklik sonrası aynı baseline ile tekrar ölçüm aldın." },
  { id: "effects", title: "Niagara ve ses yükünü test et", tool: "Niagara / Audio", purpose: "Spawn rate, bounds, concurrency ve sürekli çalışan sistemler frame-time dalgalanması yaratabilir.", action: "Emitter sayısı, bounds ve concurrency değerlerini tek tek test et.", verify: "Efekti kapatıp açarak etkisini ölçebiliyorsun." },
  { id: "package", title: "Hedef build üzerinde doğrula", tool: "Packaging / Platform", purpose: "Editör ölçümü paketlenmiş oyunun gerçek davranışını temsil etmeyebilir.", action: "Development build al; hedef cihazda aynı senaryoyu çalıştır ve sonucu kaydet.", verify: "Editör ve paket build farklarını not ettin." },
];
const fallback: OptimizationState = { checks: [], baseline: "", result: "", notes: "" };
function readState(): OptimizationState { try { const value = window.localStorage.getItem(STORAGE_KEY); return value ? { ...fallback, ...JSON.parse(value) } : fallback; } catch { return fallback; } }

export function OptimizationCenter({ onOpenLesson }: { onOpenLesson: (id: string) => void }) {
  const [state, setState] = useState<OptimizationState>(() => readState());
  const [selectedId, setSelectedId] = useState(tasks[0].id);
  const selected = tasks.find(task => task.id === selectedId) ?? tasks[0];
  const completed = state.checks.length;
  const percent = Math.round((completed / tasks.length) * 100);
  const nextTask = useMemo(() => tasks.find(task => !state.checks.includes(task.id)), [state.checks]);

  useEffect(() => { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }, [state]);
  const toggle = (id: string) => setState(current => ({ ...current, checks: current.checks.includes(id) ? current.checks.filter(item => item !== id) : [...current.checks, id] }));

  return <section className="panel optimization-center" id="optimization-center">
    <div className="section-heading"><div><p className="eyebrow"><Gauge size={13} /> OPTIMIZATION CENTER</p><h2>Ölç, değiştir, tekrar ölç</h2><p className="section-subtitle">UE5 performansını tahminle değil Stat Unit, Unreal Insights ve GPU Visualizer ölçümleriyle değerlendir.</p></div><div className="optimization-score"><strong>%{percent}</strong><span>{completed}/{tasks.length} kontrol</span></div></div>
    <div className="optimization-track"><span style={{ width: `${percent}%` }} /></div>
    <div className="optimization-layout"><div className="optimization-task-list">{tasks.map(task => <button key={task.id} className={`optimization-task ${selectedId === task.id ? "selected" : ""}`} onClick={() => setSelectedId(task.id)}><span className={`optimization-check ${state.checks.includes(task.id) ? "done" : ""}`}>{state.checks.includes(task.id) && <Check size={12} />}</span><span><b>{task.title}</b><small>{task.tool}</small></span><ChevronRight size={14} /></button>)}</div><article className="optimization-detail"><div className="optimization-detail-top"><span>{selected.tool}</span><b>{state.checks.includes(selected.id) ? "DOĞRULANDI" : "SIRADA"}</b></div><h3>{selected.title}</h3><p>{selected.purpose}</p><div className="optimization-step"><strong>Uygulama</strong><span>{selected.action}</span></div><div className="optimization-step"><strong>Kontrol ölçütü</strong><span>{selected.verify}</span></div><button className={state.checks.includes(selected.id) ? "outline-button" : "primary-button compact"} onClick={() => toggle(selected.id)}>{state.checks.includes(selected.id) ? <><Check size={14} /> Tamamlandı</> : <><Target size={14} /> Kontrolü tamamla</>}</button></article></div>
    <div className="optimization-record"><div className="optimization-record-heading"><div><p className="eyebrow">ÖLÇÜM KAYDI</p><b>{nextTask ? `Sonraki odak: ${nextTask.title}` : "Tüm kontroller tamamlandı"}</b></div><Activity size={17} /></div><div className="optimization-fields"><label>Baseline değerleri<textarea value={state.baseline} onChange={event => setState(current => ({ ...current, baseline: event.target.value }))} placeholder="Örn. Game 8.2 ms · GPU 12.4 ms · Frame 16.7 ms" /></label><label>Optimizasyon sonrası<textarea value={state.result} onChange={event => setState(current => ({ ...current, result: event.target.value }))} placeholder="Örn. GPU 9.8 ms · aynı sahne ve ayarlar" /></label><label>Teknik notlar<textarea value={state.notes} onChange={event => setState(current => ({ ...current, notes: event.target.value }))} placeholder="Değişiklik, kalite etkisi ve hedef platform notları..." /></label></div><div className="optimization-footer"><span><Save size={13} /> Bu kayıt yalnızca bu cihazda saklanır.</span><button className="text-button" onClick={() => onOpenLesson("optimization")}>Optimizasyon dersini aç <ChevronRight size={14} /></button></div></div>
  </section>;
}
