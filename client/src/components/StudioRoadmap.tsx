import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Check, Clipboard, Flag, Gauge, Link2, ListFilter, Medal, Rocket, RotateCcw, Sparkles, Target } from "lucide-react";

type Milestone = {
  id: string;
  phase: string;
  title: string;
  detail: string;
  deliverable: string;
  lessonId?: string;
  lessonTitle?: string;
};

type StudioTrack = {
  id: string;
  title: string;
  eyebrow: string;
  description: string;
  accent: string;
  stack: string[];
  ship: string;
  milestones: Milestone[];
};

type StudioState = {
  trackId: string;
  projectName: string;
  status: "fikir" | "uretim" | "playtest" | "hazir";
  targetDate: string;
  brief: string;
  demoUrl: string;
  completed: Record<string, Record<string, boolean>>;
};

const STORAGE_KEY = "unreal-academy-studio-v1";

const tracks: StudioTrack[] = [
  {
    id: "horror-vertical-slice",
    title: "Karanlık Koridor",
    eyebrow: "HORROR VERTICAL SLICE",
    description: "15 dakikalık oynanabilir bir korku deneyimi: atmosfer, etkileşim, ses ve takip eden bir AI tek bir dikey dilimde birleşir.",
    accent: "red",
    stack: ["Blueprint", "Lumen", "MetaSounds", "AI Perception"],
    ship: "Oynanabilir vertical slice + kısa tasarım dokümanı",
    milestones: [
      { id: "h-brief", phase: "01 · Vizyon", title: "Oyuncu deneyimini kilitle", detail: "Tek cümlelik korku vaadini, oyuncunun hedefini ve başarısızlık hissini yaz.", deliverable: "One-page game brief" },
      { id: "h-blockout", phase: "02 · Blockout", title: "Training Room blockout", detail: "Giriş, kilitli kapı, alternatif rota ve final odasından oluşan küçük bir map kur.", deliverable: "PIE blockout map", lessonId: "actors", lessonTitle: "Actor yerleştirme ve transform" },
      { id: "h-interaction", phase: "03 · Gameplay", title: "Etkileşim omurgası", detail: "Line Trace + Blueprint Interface ile kapı, anahtar ve not etkileşimlerini bağla.", deliverable: "Interactable kit", lessonId: "blueprint-intro", lessonTitle: "Blueprint nedir?" },
      { id: "h-atmosphere", phase: "04 · Atmosfer", title: "Işık ve ses gerilimi", detail: "Üç ışık durumu, konumsal ses ve oyuncu yaklaşınca tetiklenen tek bir korku anı üret.", deliverable: "Atmosphere pass", lessonId: "lighting", lessonTitle: "Lighting ve Lumen temelleri" },
      { id: "h-threat", phase: "05 · Tehdit", title: "AI takip ve kayıp", detail: "AI oyuncuyu görsün, son konumu arasın ve bulamayınca devriyeye dönsün.", deliverable: "Threat behavior", lessonId: "ai", lessonTitle: "AI Perception ve Behavior Tree" },
      { id: "h-polish", phase: "06 · Teslim", title: "15 dakikalık akış testi", detail: "Yeni bir oyuncunun yönlendirme almadan akışı tamamlayabildiğini gözlemle ve üç iyileştirme uygula.", deliverable: "Playable build + test notes", lessonId: "packaging", lessonTitle: "Packaging ve platform ayarları" },
    ],
  },
  {
    id: "blueprint-arcade",
    title: "Signal Runner",
    eyebrow: "BLUEPRINT SYSTEMS BUILD",
    description: "Input, skor, wave sistemi, UI ve Save Game kullanarak küçük ama tamamlanmış bir arcade loop geliştir.",
    accent: "cyan",
    stack: ["Enhanced Input", "Blueprint", "UMG", "Save Game"],
    ship: "Tekrar oynanabilir arcade prototipi",
    milestones: [
      { id: "a-loop", phase: "01 · Core Loop", title: "30 saniyelik eğlence", detail: "Oyuncunun hareket ettiği, hedef topladığı ve süre/tehlike baskısı yaşadığı çekirdek döngüyü kağıtta tanımla.", deliverable: "Core loop diagram" },
      { id: "a-input", phase: "02 · Kontrol", title: "Input sözleşmesi", detail: "Move, Dash ve Interact Action'larını klavye/gamepad ile bağla; gereksiz Tick kullanma.", deliverable: "Input map + test matrix", lessonId: "input", lessonTitle: "Enhanced Input ile oyuncu kontrolü" },
      { id: "a-score", phase: "03 · Sistem", title: "Skor ve wave yönetimi", detail: "Skor, combo ve wave state'lerini tek bir Blueprint yöneticisinde topla.", deliverable: "Score manager", lessonId: "blueprint-intro", lessonTitle: "Blueprint nedir?" },
      { id: "a-ui", phase: "04 · Feedback", title: "Okunabilir HUD", detail: "Skor, süre, combo ve wave bilgisini event-driven UI ile güncelle.", deliverable: "Playable HUD", lessonId: "ui", lessonTitle: "UMG ile temel kullanıcı arayüzü" },
      { id: "a-save", phase: "05 · Meta", title: "En yüksek skor kaydı", detail: "Yeni rekoru güvenli slot'a yaz, kayıt yoksa varsayılan state ile başla.", deliverable: "Save/load flow", lessonId: "save", lessonTitle: "Save Game ile ilerleme kaydı" },
      { id: "a-ship", phase: "06 · Teslim", title: "Build ve oyuncu testi", detail: "Temiz bir makinede build'i aç, üç gözlemciyle ilk 60 saniyeyi test et.", deliverable: "Development build + notes", lessonId: "packaging", lessonTitle: "Packaging ve platform ayarları" },
    ],
  },
  {
    id: "environment-cinematic",
    title: "Neon Outpost",
    eyebrow: "ENVIRONMENT ART SPRINT",
    description: "Tek bir güçlü çevre sahnesi üret: modular kit, material instance, lighting, Niagara ve sinematik sunum birlikte çalışsın.",
    accent: "violet",
    stack: ["Level Design", "Materials", "Lumen", "Niagara"],
    ship: "Portfolyo kalitesinde çevre sahnesi + breakdown",
    milestones: [
      { id: "e-reference", phase: "01 · Yön", title: "Reference board", detail: "Renk, ölçek, yüzey ve hikâye referanslarını tek bir görsel hedefte topla.", deliverable: "Reference board" },
      { id: "e-kit", phase: "02 · Kit", title: "Modular asset ailesi", detail: "Duvar, zemin, kolon ve trim parçalarını grid/snap kuralıyla üret.", deliverable: "Modular kit", lessonId: "actors", lessonTitle: "Actor yerleştirme ve transform" },
      { id: "e-material", phase: "03 · Yüzey", title: "Material instance dili", detail: "Tek parent materyalden en az dört yüzey varyasyonu oluştur ve parametreleri adlandır.", deliverable: "Material library", lessonId: "materials", lessonTitle: "Material Editor'a giriş" },
      { id: "e-light", phase: "04 · Işık", title: "Hero composition", detail: "Kamerayı, key/fill/rim ışığı ve Lumen yansımalarını tek bir odak noktası etrafında kur.", deliverable: "Lighting pass", lessonId: "lighting", lessonTitle: "Lighting ve Lumen temelleri" },
      { id: "e-vfx", phase: "05 · Yaşam", title: "Hareketli detay", detail: "Sis, kıvılcım veya hologram gibi tek bir Niagara sistemini performans sınırıyla ekle.", deliverable: "VFX pass", lessonId: "niagara", lessonTitle: "Niagara ile parçacık efektleri" },
      { id: "e-breakdown", phase: "06 · Teslim", title: "Breakdown ve sunum", detail: "Final görüntüsü, wireframe/kit görünümü ve kısa teknik açıklamayı birlikte hazırla.", deliverable: "Portfolio package", lessonId: "packaging", lessonTitle: "Packaging ve platform ayarları" },
    ],
  },
];

const emptyState: StudioState = { trackId: tracks[0].id, projectName: "Yeni Unreal projem", status: "fikir", targetDate: "", brief: "", demoUrl: "", completed: {} };

function loadState(): StudioState {
  if (typeof window === "undefined") return emptyState;
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null") as Partial<StudioState> | null;
    if (!parsed) return emptyState;
    return {
      trackId: tracks.some(track => track.id === parsed.trackId) ? parsed.trackId! : emptyState.trackId,
      projectName: parsed.projectName?.trim() || emptyState.projectName,
      status: parsed.status === "uretim" || parsed.status === "playtest" || parsed.status === "hazir" ? parsed.status : "fikir",
      targetDate: parsed.targetDate ?? "",
      brief: parsed.brief ?? "",
      demoUrl: parsed.demoUrl ?? "",
      completed: parsed.completed ?? {},
    };
  } catch {
    return emptyState;
  }
}

export function StudioRoadmap({ onOpenLesson }: { onOpenLesson?: (lessonId: string) => void }) {
  const [state, setState] = useState<StudioState>(loadState);
  const [copied, setCopied] = useState(false);
  const [phaseFilter, setPhaseFilter] = useState("all");
  const activeTrack = tracks.find(track => track.id === state.trackId) ?? tracks[0];
  const completed = state.completed[activeTrack.id] ?? {};
  const completedCount = activeTrack.milestones.filter(item => completed[item.id]).length;
  const progress = Math.round((completedCount / activeTrack.milestones.length) * 100);
  const nextMilestone = activeTrack.milestones.find(item => !completed[item.id]);
  const phases = [...new Set(activeTrack.milestones.map(item => item.phase))];
  const visibleMilestones = phaseFilter === "all" ? activeTrack.milestones : activeTrack.milestones.filter(item => item.phase === phaseFilter);
  const badges = [
    completedCount >= 1 ? "İlk adım" : null,
    completedCount >= 3 ? "Sistem kurucu" : null,
    progress >= 50 ? "Sprint kaptanı" : null,
    progress === 100 ? "Ship hazır" : null,
  ].filter(Boolean) as string[];

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const brief = useMemo(() => {
    const lines = [
      `UNREAL ACADEMY STUDIO BRIEF — ${state.projectName}`,
      `Yol: ${activeTrack.title}`,
      `Durum: ${state.status}`,
      `Hedef tarih: ${state.targetDate || "Belirlenmedi"}`,
      `Teslim: ${activeTrack.ship}`,
      `Brief: ${state.brief || "Henüz yazılmadı"}`,
      `Demo: ${state.demoUrl || "Henüz eklenmedi"}`,
      "",
      ...activeTrack.milestones.map((item, index) => `${index + 1}. ${item.title} — ${item.deliverable}`),
    ];
    return lines.join("\n");
  }, [activeTrack, state.projectName]);

  function changeTrack(trackId: string) {
    setState(current => ({ ...current, trackId }));
    setCopied(false);
  }

  function toggleMilestone(id: string) {
    setState(current => ({
      ...current,
      completed: {
        ...current.completed,
        [activeTrack.id]: { ...(current.completed[activeTrack.id] ?? {}), [id]: !completed[id] },
      },
    }));
  }

  function resetTrack() {
    setState(current => ({ ...current, completed: { ...current.completed, [activeTrack.id]: {} } }));
  }

  async function copyBrief() {
    try {
      await navigator.clipboard.writeText(brief);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="studio-roadmap" id="studio-mode" aria-labelledby="studio-mode-title">
      <div className="studio-heading">
        <div>
          <p className="eyebrow"><Sparkles size={13} /> STUDIO MODE</p>
          <h2 id="studio-mode-title">Ders izlemekten proje üretmeye geç</h2>
          <p className="studio-subtitle">Bir yol seç, milestone'ları tamamla ve sonunda portfolyona koyabileceğin gerçek bir çıktı üret.</p>
        </div>
        <div className="studio-heading-badge"><Rocket size={16} /><span>{completedCount}/{activeTrack.milestones.length} milestone</span></div>
      </div>

      <div className="studio-track-grid" role="list" aria-label="Proje yolları">
        {tracks.map(track => (
          <button
            key={track.id}
            type="button"
            role="listitem"
            aria-pressed={state.trackId === track.id}
            className={`studio-track-card ${track.accent} ${state.trackId === track.id ? "selected" : ""}`}
            onClick={() => changeTrack(track.id)}
          >
            <span className="studio-track-eyebrow">{track.eyebrow}</span>
            <strong>{track.title}</strong>
            <span>{track.description}</span>
            <div className="studio-chip-row">{track.stack.map(item => <em key={item}>{item}</em>)}</div>
          </button>
        ))}
      </div>

      <div className="studio-workbench">
        <div className="studio-workbench-top">
          <div>
            <span className={`studio-track-mark ${activeTrack.accent}`}><Target size={17} /></span>
            <div>
              <p className="eyebrow">AKTİF PROJE YOLU</p>
              <h3>{activeTrack.title}</h3>
            </div>
          </div>
          <div className="studio-actions">
            <button type="button" className="studio-quiet-button" onClick={resetTrack}><RotateCcw size={14} /> Sıfırla</button>
            <button type="button" className="studio-brief-button" onClick={copyBrief}><Clipboard size={14} /> {copied ? "Kopyalandı" : "Brief'i kopyala"}</button>
          </div>
        </div>

        <div className="studio-project-line">
          <label htmlFor="studio-project-name">Proje adı</label>
          <input id="studio-project-name" value={state.projectName} onChange={event => setState(current => ({ ...current, projectName: event.target.value }))} maxLength={60} />
          <div className="studio-progress-summary"><Gauge size={15} /><strong>{progress}%</strong><span>{activeTrack.ship}</span></div>
        </div>
        <div className="studio-meta-grid">
          <label><span>Proje durumu</span><select value={state.status} onChange={event => setState(current => ({ ...current, status: event.target.value as StudioState["status"] }))}><option value="fikir">Fikir aşamasında</option><option value="uretim">Üretimde</option><option value="playtest">Playtest</option><option value="hazir">Gönderime hazır</option></select></label>
          <label><span><CalendarDays size={13} /> Hedef tarih</span><input type="date" value={state.targetDate} onChange={event => setState(current => ({ ...current, targetDate: event.target.value }))} /></label>
          <label><span><Link2 size={13} /> Demo / portfolyo bağlantısı</span><input type="url" placeholder="https://..." value={state.demoUrl} onChange={event => setState(current => ({ ...current, demoUrl: event.target.value }))} /></label>
        </div>
        <label className="studio-brief-field"><span>Bu projenin oyuncuya vaadi</span><textarea rows={2} maxLength={220} placeholder="Oyuncu bu deneyimde ne hissedecek veya ne öğrenecek?" value={state.brief} onChange={event => setState(current => ({ ...current, brief: event.target.value }))} /></label>
        {badges.length > 0 && <div className="studio-badges"><span className="studio-badges-title"><Medal size={14} /> KAZANIMLAR</span>{badges.map(badge => <span className="studio-badge" key={badge}>{badge}</span>)}</div>}
        <div className="studio-progress-track" role="progressbar" aria-label="Studio Mode ilerlemesi" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${progress}%` }} /></div>

        {nextMilestone && (
          <div className="studio-next-mission">
            <div className="studio-next-icon"><Flag size={18} /></div>
            <div><span className="eyebrow">SIRADAKİ MİSYON · {nextMilestone.phase}</span><strong>{nextMilestone.title}</strong><p>{nextMilestone.detail}</p></div>
            <div className="studio-next-actions">
              <span className="studio-deliverable">{nextMilestone.deliverable}</span>
              {nextMilestone.lessonId && onOpenLesson && <button type="button" className="studio-lesson-button" onClick={() => onOpenLesson(nextMilestone.lessonId!)}>Dersi aç</button>}
            </div>
          </div>
        )}
        {!nextMilestone && <div className="studio-complete-banner"><Check size={20} /><div><strong>Vertical slice tamamlandı.</strong><span>Şimdi build'i paylaş, geri bildirim topla ve ikinci iterasyona geç.</span></div></div>}

        <div className="studio-milestone-toolbar">
          <span><ListFilter size={14} /> Sprint görünümü</span>
          <select value={phaseFilter} onChange={event => setPhaseFilter(event.target.value)} aria-label="Sprint filtresi"><option value="all">Tüm fazlar</option>{phases.map(phase => <option value={phase} key={phase}>{phase}</option>)}</select>
          <strong>{visibleMilestones.filter(item => completed[item.id]).length}/{visibleMilestones.length} tamamlandı</strong>
        </div>
        <div className="studio-milestones">
          {visibleMilestones.map((milestone, index) => {
            const isDone = Boolean(completed[milestone.id]);
            return (
              <button type="button" key={milestone.id} className={`studio-milestone ${isDone ? "done" : ""}`} onClick={() => toggleMilestone(milestone.id)} aria-pressed={isDone}>
                <span className="studio-milestone-index">{isDone ? <Check size={15} /> : String(index + 1).padStart(2, "0")}</span>
                <span className="studio-milestone-copy"><small>{milestone.phase}</small><strong>{milestone.title}</strong><span>{milestone.detail}</span></span>
                <span className="studio-milestone-output">{milestone.deliverable}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
