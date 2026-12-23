import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, CheckCircle2, Circle, ExternalLink, Lightbulb, RotateCcw } from "lucide-react";

type Challenge = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  nodes: string[];
  steps: string[];
  accent: string;
  lessonId?: string;
};

type BlueprintChallengesProps = {
  selectedNodeName?: string;
  onOpenNode?: (name: string) => void;
  onOpenLessonById?: (id: string) => void;
};

const STORAGE_KEY = "unreal-academy-blueprint-challenges-v1";

const challenges: Challenge[] = [
  {
    id: "flashlight-branch",
    eyebrow: "01 · KOŞULLU AKIŞ",
    title: "Branch ile fener kontrolü",
    description: "Oyuncu etkileşim tuşuna bastığında fener açıksa kapat, kapalıysa aç. Boolean değişkeni Branch ile iki farklı akışa ayır.",
    nodes: ["EnhancedInputAction", "Branch", "Get [VariableName]", "Set [VariableName]"],
    steps: ["IsFlashlightOn Boolean değişkenini oluştur.", "Etkileşim aksiyonundan sonra Branch ekle.", "True ve False çıkışlarını feneri açıp kapatan akışlara bağla.", "Play in Editor'da iki durumu da test edip Compile et."],
    accent: "cyan",
    lessonId: "blueprint-intro",
  },
  {
    id: "timeline-door",
    eyebrow: "02 · YUMUŞAK ANİMASYON",
    title: "Timeline ile kapı aç",
    description: "Bir kapıyı anında değil, kontrollü ve yumuşak biçimde aç. Timeline değerini kapının rotasyonuna dönüştür.",
    nodes: ["Timeline", "Set Relative Rotation", "Lerp (Rotator)", "Event BeginPlay"],
    steps: ["DoorOpen Timeline'ını 0–1 aralığında oluştur.", "Float track ekleyip kapının açılma eğrisini ayarla.", "Update pinini Lerp (Rotator) üzerinden kapıya bağla.", "Play ve Reverse ile açılma/kapanmayı test et."],
    accent: "violet",
    lessonId: "blueprint-intro",
  },
  {
    id: "enhanced-input",
    eyebrow: "03 · OYUNCU ETKİLEŞİMİ",
    title: "Enhanced Input ile etkileş",
    description: "Eylem tuşunu platformdan bağımsız bir Input Action olarak tanımla ve oyuncunun baktığı nesneyle etkileşimi tetikle.",
    nodes: ["EnhancedInputAction", "Line Trace By Channel", "Get Player Character", "Cast To"],
    steps: ["IA_Interact Input Action ve Mapping Context oluştur.", "Context'i local player'a BeginPlay'de ekle.", "Started anında kamera yönünde Line Trace çalıştır.", "Vurulan Actor'ü Cast ederek Interact event'ini çağır."],
    accent: "blue",
    lessonId: "input",
  },
  {
    id: "widget-hud",
    eyebrow: "04 · UMG ARAYÜZÜ",
    title: "Create Widget ile HUD",
    description: "Oyuncunun sağlık veya görev bilgisini gösteren bir Widget Blueprint oluştur ve oyun başladığında ekrana ekle.",
    nodes: ["Create Widget", "Add to Viewport", "Event BeginPlay", "Set [VariableName]"],
    steps: ["WBP_PlayerHUD adında bir Widget Blueprint oluştur.", "Canvas'a sağlık çubuğu ve durum metni ekle.", "BeginPlay'de Create Widget ile instance üret.", "Return Value'yu Add to Viewport'a bağlayıp veriyi güncelle."],
    accent: "orange",
    lessonId: "ui",
  },
  {
    id: "ai-blackboard",
    eyebrow: "05 · YAPAY ZEKÂ",
    title: "Blackboard ile takip",
    description: "AI Perception'ın gördüğü oyuncu referansını Blackboard'a yaz ve Behavior Tree üzerinden takip davranışına dönüştür.",
    nodes: ["AI Perception", "Set Blackboard Value as Object", "Get Blackboard Value as Object", "Behavior Tree"],
    steps: ["TargetActor Object tipinde Blackboard key oluştur.", "AI Perception sight olayında hedefi bu key'e yaz.", "Behavior Tree'ye Blackboard decorator ve Move To ekle.", "Hedef kaybolduğunda key'i temizleyip davranışı durdur."],
    accent: "green",
    lessonId: "ai",
  },
];

function readCompleted(): Record<string, boolean> {
  if (typeof window === "undefined") return {};
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "{}");
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function BlueprintChallenges({ selectedNodeName, onOpenNode, onOpenLessonById }: BlueprintChallengesProps) {
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>(readCompleted);
  const [activeId, setActiveId] = useState(challenges[0].id);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(completedSteps));
  }, [completedSteps]);

  const activeChallenge = challenges.find(challenge => challenge.id === activeId) ?? challenges[0];
  const totalCompleted = useMemo(() => Object.values(completedSteps).filter(Boolean).length, [completedSteps]);
  const challengeProgress = (challenge: Challenge) => {
    const done = challenge.steps.filter((_, index) => completedSteps[`${challenge.id}:${index}`]).length;
    return Math.round((done / challenge.steps.length) * 100);
  };
  const toggleStep = (index: number) => {
    const key = `${activeChallenge.id}:${index}`;
    setCompletedSteps(current => ({ ...current, [key]: !current[key] }));
  };
  const resetChallenge = () => {
    setCompletedSteps(current => {
      const next = { ...current };
      activeChallenge.steps.forEach((_, index) => delete next[`${activeChallenge.id}:${index}`]);
      return next;
    });
  };

  return (
    <section className="challenge-section" aria-labelledby="blueprint-challenges-title">
      <div className="challenge-heading">
        <div>
          <p className="eyebrow"><Lightbulb size={13} /> UYGULAMALI BLUEPRINT GÖREVLERİ</p>
          <h2 id="blueprint-challenges-title">Node bilgisini küçük sistemlere dönüştür</h2>
          <p className="challenge-subtitle">Her görevi adım adım tamamla; ilerlemen yalnızca bu cihazda saklanır.</p>
        </div>
        <div className="challenge-summary" aria-label={`${totalCompleted} adım tamamlandı`}>
          <strong>{totalCompleted}</strong><span>/ {challenges.reduce((sum, challenge) => sum + challenge.steps.length, 0)} adım</span>
        </div>
      </div>

      <div className="challenge-layout">
        <nav className="challenge-list" aria-label="Blueprint görevleri">
          {challenges.map(challenge => {
            const progress = challengeProgress(challenge);
            return (
              <button key={challenge.id} className={`challenge-card ${activeId === challenge.id ? "is-active" : ""} ${progress === 100 ? "is-complete" : ""}`} onClick={() => setActiveId(challenge.id)} aria-pressed={activeId === challenge.id}>
                <span className={`challenge-number ${challenge.accent}`}>{challenge.id.split("-")[0].slice(0, 2).toUpperCase()}</span>
                <span className="challenge-card-copy"><small>{challenge.eyebrow}</small><b>{challenge.title}</b><span className="challenge-card-progress"><i style={{ width: `${progress}%` }} /></span></span>
                {progress === 100 ? <CheckCircle2 size={17} /> : <span className="challenge-percent">{progress}%</span>}
              </button>
            );
          })}
        </nav>

        <article className={`challenge-detail ${activeChallenge.accent}`}>
          <div className="challenge-detail-header">
            <div><p className="eyebrow">{activeChallenge.eyebrow}</p><h3>{activeChallenge.title}</h3></div>
            <span className="challenge-status">{challengeProgress(activeChallenge)}% tamamlandı</span>
          </div>
          <p className="challenge-description">{activeChallenge.description}</p>
          <div className="challenge-progress-track" role="progressbar" aria-label={`${activeChallenge.title} ilerlemesi`} aria-valuenow={challengeProgress(activeChallenge)} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${challengeProgress(activeChallenge)}%` }} /></div>

          <div className="challenge-columns">
            <div className="challenge-block"><h4>Gereken node'lar</h4><div className="challenge-node-list">{activeChallenge.nodes.map(node => <button key={node} className={`challenge-node ${selectedNodeName === node ? "is-selected" : ""}`} onClick={() => onOpenNode?.(node)} title={onOpenNode ? `${node} node'unu Blueprint Lab'de aç` : undefined}><span>◆</span>{node}{onOpenNode && <ExternalLink size={12} />}</button>)}</div></div>
            <div className="challenge-block"><div className="challenge-steps-title"><h4>Uygulama adımları</h4><button className="challenge-reset" onClick={resetChallenge}><RotateCcw size={12} /> Sıfırla</button></div><div className="challenge-steps">{activeChallenge.steps.map((step, index) => { const checked = Boolean(completedSteps[`${activeChallenge.id}:${index}`]); return <label key={step} className={`challenge-step ${checked ? "is-checked" : ""}`}><input type="checkbox" checked={checked} onChange={() => toggleStep(index)} /><span className="challenge-checkbox">{checked && <Check size={13} />}</span><span>{step}</span></label>; })}</div></div>
          </div>

          <div className="challenge-footer"><span>{challengeProgress(activeChallenge) === 100 ? <><CheckCircle2 size={15} /> Görev tamamlandı — harika iş.</> : <><Circle size={15} /> Tüm adımları işaretleyerek görevi tamamla.</>}</span><div>{onOpenLessonById && activeChallenge.lessonId && <button className="outline-button compact" onClick={() => onOpenLessonById(activeChallenge.lessonId!)}>İlgili dersi aç <ArrowRight size={13} /></button>}</div></div>
        </article>
      </div>
    </section>
  );
}

export default BlueprintChallenges;
