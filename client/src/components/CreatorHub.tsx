import { useMemo, useState } from "react";
import { BarChart3, Bot, CheckCircle2, FileText, HelpCircle, Lightbulb, MessageSquare, PlayCircle, Plus, Save, ShieldCheck, Sparkles } from "lucide-react";

type ModuleStatus = "Taslak" | "Hazır" | "Genişletilecek";
type CreatorHubProps = {
  completedLessons: number;
  totalLessons: number;
  quizBestScore: number;
  completedProjects: number;
  studySeconds: number;
  challengeSummary: { completed: number; total: number };
};

type Question = { id: string; lesson: string; text: string; createdAt: string };

const STORAGE = {
  plans: "unreal-academy-creator-plans-v1",
  questions: "unreal-academy-community-questions-v1",
};

const modules: { id: string; title: string; status: ModuleStatus }[] = [
  { id: "01", title: "Unreal Engine'e Giriş", status: "Hazır" },
  { id: "02", title: "Editör ve Sahne", status: "Hazır" },
  { id: "03", title: "Level Design", status: "Genişletilecek" },
  { id: "04", title: "Material Sistemi", status: "Taslak" },
  { id: "05", title: "Lighting ve Rendering", status: "Genişletilecek" },
  { id: "06", title: "Blueprint Temelleri", status: "Hazır" },
  { id: "07", title: "Input ve Gameplay", status: "Taslak" },
  { id: "08", title: "Blueprint İleri Akışlar", status: "Genişletilecek" },
  { id: "09", title: "UI ve UMG", status: "Hazır" },
  { id: "10", title: "Karakter ve Animasyon", status: "Taslak" },
  { id: "11", title: "VFX ve Niagara", status: "Genişletilecek" },
  { id: "12", title: "Ses Tasarımı", status: "Taslak" },
  { id: "13", title: "Yapay Zekâ", status: "Genişletilecek" },
  { id: "14", title: "Sistemler ve Kayıt", status: "Taslak" },
  { id: "15", title: "Build ve Yayınlama", status: "Hazır" },
  { id: "16", title: "Optimizasyon", status: "Genişletilecek" },
];
const lessonOptions = modules.map(module => module.title);
const promptChips = ["Blueprint Branch nasıl çalışır?", "Lumen performansını nasıl ölçerim?", "Bir UMG HUD akışı öner"];
const defaultPlans: Record<string, string> = Object.fromEntries(modules.map(module => [module.id, ""]));

function readLocal<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const stored = window.localStorage.getItem(key);
    return stored ? JSON.parse(stored) as T : fallback;
  } catch { return fallback; }
}
function formatDuration(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return hours ? `${hours}s ${minutes}dk` : `${minutes}dk`;
}

export function CreatorHub({ completedLessons, totalLessons, quizBestScore, completedProjects, studySeconds, challengeSummary }: CreatorHubProps) {
  const [activeTab, setActiveTab] = useState("plan");
  const [selectedModule, setSelectedModule] = useState(modules[0].id);
  const [plans, setPlans] = useState<Record<string, string>>(() => readLocal(STORAGE.plans, defaultPlans));
  const [questions, setQuestions] = useState<Question[]>(() => readLocal(STORAGE.questions, []));
  const [lesson, setLesson] = useState(lessonOptions[0]);
  const [questionText, setQuestionText] = useState("");
  const [assistantQuestion, setAssistantQuestion] = useState("");
  const [assistantAnswer, setAssistantAnswer] = useState("");

  const selectedModuleData = modules.find(module => module.id === selectedModule) ?? modules[0];
  const completionPercent = totalLessons ? Math.round((completedLessons / totalLessons) * 100) : 0;
  const certificateReady = completedLessons >= totalLessons && quizBestScore >= 5;
  const certificateRequirements = useMemo(() => [
    { label: `${totalLessons} dersin tamamlanması`, done: completedLessons >= totalLessons },
    { label: "En az 5 / 6 quiz skoru", done: quizBestScore >= 5 },
    { label: "En az bir proje teslimi", done: completedProjects > 0 },
  ], [completedLessons, totalLessons, quizBestScore, completedProjects]);

  const savePlans = (next: Record<string, string>) => { setPlans(next); window.localStorage.setItem(STORAGE.plans, JSON.stringify(next)); };
  const addQuestion = () => {
    const text = questionText.trim();
    if (!text) return;
    const next = [{ id: `${Date.now()}`, lesson, text, createdAt: new Date().toLocaleDateString("tr-TR") }, ...questions];
    setQuestions(next); window.localStorage.setItem(STORAGE.questions, JSON.stringify(next)); setQuestionText("");
  };
  const answerLocally = (prompt: string) => {
    const question = prompt.trim();
    if (!question) return;
    setAssistantQuestion(question);
    setAssistantAnswer("Yerel yardımcı prototipi: Bu soru için gerçek bir API çağrısı yapılmadı. Önce ilgili Blueprint/UE5 kavramını küçük bir test sahnesinde izole et; node bağlantılarını Compile et, Play in Editor ile doğrula ve sonucu Output Log'da kontrol et.");
  };

  return <section className="creator-hub" aria-labelledby="creator-hub-title">
    <div className="creator-heading"><div><p className="eyebrow"><Sparkles size={13} /> CREATOR HUB · LOCAL ONLY</p><h2 id="creator-hub-title">Üretim alanın</h2><p className="creator-subtitle">Eğitmen araçları, topluluk notları ve yardımcı prototipi yalnızca bu cihazda çalışır.</p></div><span className="creator-local-badge"><ShieldCheck size={13} /> Auth / backend yok</span></div>
    <div className="creator-tabs" role="tablist" aria-label="Creator Hub bölümleri">
      {[{ id: "plan", label: "İçerik planı", icon: FileText }, { id: "community", label: "Soru-cevap", icon: MessageSquare }, { id: "assistant", label: "AI yardımcı", icon: Bot }, { id: "certificate", label: "Sertifika", icon: AwardIcon }, { id: "analytics", label: "Analitik", icon: BarChart3 }].map(({ id, label, icon: Icon }) => <button type="button" role="tab" aria-selected={activeTab === id} aria-controls={`creator-panel-${id}`} className={`creator-tab ${activeTab === id ? "is-active" : ""}`} key={id} onClick={() => setActiveTab(id)}><Icon size={15} /> {label}</button>)}
    </div>
    <div className="creator-panel" id={`creator-panel-${activeTab}`} role="tabpanel" tabIndex={0}>
      {activeTab === "plan" && <div className="creator-plan-layout"><div className="creator-module-list"><div className="creator-panel-title"><div><p className="eyebrow">EĞİTMEN / ADMIN</p><h3>16 modüllük yayın planı</h3></div><span>{modules.length} modül</span></div>{modules.map(module => <button type="button" key={module.id} className={`creator-module ${selectedModule === module.id ? "is-active" : ""}`} onClick={() => setSelectedModule(module.id)}><span>{module.id}</span><strong>{module.title}</strong><em className={`creator-status creator-status-${module.status}`}>{module.status}</em></button>)}</div><div className="creator-plan-editor"><div className="creator-panel-title"><div><p className="eyebrow">PLAN NOTU</p><h3>{selectedModuleData.title}</h3></div><span className={`creator-status creator-status-${selectedModuleData.status}`}>{selectedModuleData.status}</span></div><label htmlFor="creator-plan-text">İçerik planı veya editör notu</label><textarea id="creator-plan-text" value={plans[selectedModule] ?? ""} onChange={event => savePlans({ ...plans, [selectedModule]: event.target.value })} placeholder="Bu modüle eklenecek dersleri, örnekleri veya revizyonları yaz..." /><p className="creator-hint"><Save size={13} /> Notlar otomatik olarak localStorage'a kaydedilir.</p></div></div>}
      {activeTab === "community" && <div className="creator-community"><div className="creator-form-card"><div className="creator-panel-title"><div><p className="eyebrow">YEREL TOPLULUK</p><h3>Bir soru bırak</h3></div><HelpCircle size={18} /></div><label htmlFor="creator-question-lesson">Ders seçimi</label><select id="creator-question-lesson" value={lesson} onChange={event => setLesson(event.target.value)}>{lessonOptions.map(option => <option key={option}>{option}</option>)}</select><label htmlFor="creator-question-text">Sorun</label><textarea id="creator-question-text" value={questionText} onChange={event => setQuestionText(event.target.value)} placeholder="Blueprint akışında nerede takıldın?" /><button type="button" className="primary-button" onClick={addQuestion}><Plus size={15} /> Soruyu yerel olarak ekle</button><p className="creator-hint">Soruların yalnızca bu tarayıcıda görünür; çevrimiçi paylaşılmaz.</p></div><div className="creator-question-list"><h3>Eklediğin sorular <span>{questions.length}</span></h3>{questions.length ? questions.map(item => <article className="creator-question" key={item.id}><span className="creator-question-meta">{item.lesson} · {item.createdAt}</span><p>{item.text}</p></article>) : <div className="creator-empty"><MessageSquare size={18} /> Henüz soru eklemedin.</div>}</div></div>}
      {activeTab === "assistant" && <div className="creator-assistant"><div className="creator-assistant-copy"><div className="creator-panel-title"><div><p className="eyebrow">AI UNREAL YARDIMCISI</p><h3>Yerel yardımcı prototipi</h3></div><Bot size={20} /></div><p>Hazır ipuçlarından birini seç veya kendi sorunu yaz. Bu demo gerçek API çağrısı yapmaz ve veriyi sunucuya göndermez.</p><div className="creator-prompt-chips">{promptChips.map(prompt => <button type="button" key={prompt} onClick={() => answerLocally(prompt)}>{prompt}</button>)}</div><label htmlFor="creator-assistant-question">Kullanıcı sorusu</label><textarea id="creator-assistant-question" value={assistantQuestion} onChange={event => setAssistantQuestion(event.target.value)} placeholder="Örn. Timeline ile kapıyı nasıl yumuşak açarım?" /><button type="button" className="primary-button" onClick={() => answerLocally(assistantQuestion)}><Lightbulb size={15} /> Yerel yanıt oluştur</button></div><div className="creator-answer" aria-live="polite"><Bot size={19} /><div><strong>{assistantAnswer ? "Demo yanıtı" : "Yanıt alanı"}</strong><p>{assistantAnswer || "Bir prompt seçtiğinde güvenli, sabit bir UE5 çalışma kontrol listesi burada görünecek."}</p></div></div></div>}
      {activeTab === "certificate" && <div className="creator-certificate"><div className={`creator-certificate-card ${certificateReady ? "is-ready" : ""}`}><AwardIcon size={28} /><p className="eyebrow">YETERLİLİK DURUMU</p><h3>{certificateReady ? "Sertifika koşullarını tamamladın" : "Sertifika için ilerlemeye devam et"}</h3><strong>{completionPercent}%</strong><span>{completedLessons} / {totalLessons} ders tamamlandı</span></div><div className="creator-requirements"><h3>Sertifika koşulları</h3>{certificateRequirements.map(requirement => <div className="creator-requirement" key={requirement.label}><CheckCircle2 size={16} className={requirement.done ? "is-done" : ""} /><span>{requirement.label}</span><em>{requirement.done ? "Tamam" : "Bekliyor"}</em></div>)}<p className="creator-hint">Bu ekran bir yerel demo görünümüdür; resmi sertifika üretimi yoktur.</p></div></div>}
      {activeTab === "analytics" && <div className="creator-analytics"><div className="creator-analytics-grid"><div><BookIcon /><strong>{completedLessons}</strong><span>Tamamlanan ders</span></div><div><FolderIcon /><strong>{completedProjects}</strong><span>Tamamlanan proje</span></div><div><CheckCircle2 /><strong>{challengeSummary.completed} / {challengeSummary.total}</strong><span>Challenge özeti</span></div><div><PlayCircle /><strong>{formatDuration(studySeconds)}</strong><span>Toplam çalışma</span></div></div><div className="creator-media-placeholder"><PlayCircle size={24} /><div><h3>Ders videoları için medya alanı</h3><p>Henüz video eklenmedi. Bu kart medya içeriği geldiğinde kullanılacak.</p></div></div></div>}
    </div>
  </section>;
}

function AwardIcon({ size = 18 }: { size?: number }) { return <ShieldCheck size={size} aria-hidden="true" />; }
function BookIcon() { return <FileText size={17} aria-hidden="true" />; }
function FolderIcon() { return <Save size={17} aria-hidden="true" />; }

export default CreatorHub;
