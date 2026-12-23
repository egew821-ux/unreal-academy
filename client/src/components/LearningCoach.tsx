import { useEffect, useMemo, useState } from "react";
import { ArrowRight, BookOpen, Bot, Check, Clock3, Send, Sparkles } from "lucide-react";

type CoachMessage = { id: number; role: "user" | "coach"; text: string };
type AssessmentHistory = { correct: number; total: number; wrongTopics: string[]; attempts: number };

type LearningCoachProps = {
  completedLessons: number;
  totalLessons: number;
  overallProgress: number;
  studyMinutes: number;
  onOpenLesson: (id: string) => void;
};

const STORAGE_KEY = "unreal-academy-learning-coach-v1";
const ASSESSMENT_KEY = "unreal-academy-assessment-center-v1";
const fallbackHistory: AssessmentHistory = { correct: 0, total: 0, wrongTopics: [], attempts: 0 };

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const value = window.localStorage.getItem(key);
    return value ? JSON.parse(value) as T : fallback;
  } catch { return fallback; }
}

function getCoachResponse(input: string, context: { progress: number; completed: number; total: number; studyMinutes: number; wrongTopics: string[] }) {
  const query = input.toLocaleLowerCase("tr-TR");
  if (query.includes("branch") || query.includes("boolean")) return "Branch, Boolean Condition değerine göre True veya False execution çıkışını çalıştırır. Önce koşulu üret, sonra iki çıkışın da beklenen durumda ne yapacağını test et. İstersen Blueprint Temelleri dersini tekrar açabilirsin.";
  if (query.includes("timeline") || query.includes("kapı")) return "Kapı açılışı için Timeline üzerinde Float track kullanıp değeri Lerp veya rotasyon interpolasyonuna bağlayabilirsin. Update pinini Set Relative Rotation akışına bağlamayı ve Reverse durumunu ayrıca test etmeyi unutma.";
  if (query.includes("input") || query.includes("tuş") || query.includes("mapping")) return "Enhanced Input’ta Input Action tek başına yeterli değildir. Mapping Context’i local player subsystem’e ekle, ardından Started/Triggered/Completed durumunu kullanım amacına göre seç.";
  if (query.includes("ai") || query.includes("blackboard")) return "AI Perception verisi çalışma zamanı hedefini güncellediğinde Blackboard key’i Behavior Tree tarafından okunabilir. Key türünü ve Move To task’ının kullandığı key adını birebir kontrol et.";
  if (query.includes("ne çalış") || query.includes("öner") || query.includes("sırada")) {
    if (context.wrongTopics.length) return `Son assessment kayıtlarına göre önce şu konuları tekrar et: ${context.wrongTopics.join(", ")}. Tek oturumda bir konuyu seç, kısa bir Blueprint akışı kur ve ardından aynı konudan bir soruyu yeniden çöz.`;
    if (context.progress < 25) return "Önce Blueprint Temelleri ve Enhanced Input derslerini tamamlamanı öneririm. Her dersi açmak ilerleme vermez; ilerleme yalnızca ders içindeki ‘Dersi tamamla’ düğmesiyle kaydedilir.";
    return `Şu an ${context.completed}/${context.total} ders tamamladın ve ${context.studyMinutes} dakika çalışma kaydın var. Bir sonraki adım olarak mevcut projelerden birinin checklist’ini tamamlayıp sonucu PIE içinde test et.`;
  }
  if (query.includes("ilerleme") || query.includes("kaç")) return `Bu cihazdaki kayıtlarına göre genel ders ilerlemen %${context.progress}; ${context.completed}/${context.total} ders tamamlandı ve toplam çalışma süren ${context.studyMinutes} dakika. Bu değerler yalnızca yerel cihaz verisidir.`;
  return "Sorunu UE5 terimleriyle biraz daha somutlaştırabilir misin? Örneğin ‘Enhanced Input event’i neden çalışmıyor?’ veya ‘Timeline ile kapı nasıl açılır?’ diye sorabilirsin. Bu koç şu anda yerel kural tabanlı öneriler kullanıyor; gerçek bir LLM yanıtı vermiyor.";
}

export function LearningCoach({ completedLessons, totalLessons, overallProgress, studyMinutes, onOpenLesson }: LearningCoachProps) {
  const [messages, setMessages] = useState<CoachMessage[]>(() => readJson(STORAGE_KEY, []));
  const [input, setInput] = useState("");
  const history = readJson<AssessmentHistory>(ASSESSMENT_KEY, fallbackHistory);
  const wrongTopics = useMemo(() => Array.from(new Set(history.wrongTopics ?? [])), [history.wrongTopics]);
  const context = { progress: overallProgress, completed: completedLessons, total: totalLessons, studyMinutes, wrongTopics };
  const suggestions = ["Sırada ne çalışmalıyım?", "Timeline ile kapı nasıl yapılır?", "Enhanced Input neden çalışmıyor?"];

  useEffect(() => { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-12))); }, [messages]);

  const ask = (question: string) => {
    const trimmed = question.trim();
    if (!trimmed) return;
    setMessages(current => [...current, { id: Date.now(), role: "user", text: trimmed }, { id: Date.now() + 1, role: "coach", text: getCoachResponse(trimmed, context) }]);
    setInput("");
  };

  return <section className="panel learning-coach" id="learning-coach">
    <div className="section-heading"><div><p className="eyebrow"><Bot size={13} /> AI TUTOR · YEREL ÖĞRENME KOÇU</p><h2>Nerede takıldığını birlikte netleştir</h2><p className="section-subtitle">İlerleme ve assessment kayıtlarını kullanarak çalışma önerisi üretir. Bu sürüm gerçek LLM çağrısı yapmaz.</p></div><div className="coach-status"><span className="status-dot" /> CİHAZ İÇİ</div></div>
    <div className="coach-context"><span><Check size={13} /> %{overallProgress} ilerleme</span><span><BookOpen size={13} /> {completedLessons}/{totalLessons} ders</span><span><Clock3 size={13} /> {studyMinutes} dk çalışma</span>{wrongTopics.length > 0 && <span className="coach-warning"><Sparkles size={13} /> {wrongTopics.length} tekrar konusu</span>}</div>
    <div className="coach-layout"><div className="coach-chat" aria-live="polite">{messages.length === 0 ? <div className="coach-empty"><Sparkles size={24} /><b>Çalışma koçuna bir soru sor</b><span>Yanıtlar mevcut yerel kayıtlarına ve Unreal Engine çalışma kurallarına göre oluşturulur.</span><div className="coach-suggestions">{suggestions.map(suggestion => <button key={suggestion} onClick={() => ask(suggestion)}>{suggestion}<ArrowRight size={13} /></button>)}</div></div> : messages.map(message => <div className={`coach-message ${message.role}`} key={message.id}><span>{message.role === "coach" ? <Bot size={13} /> : "Sen"}</span><p>{message.text}</p></div>)}</div><form className="coach-form" onSubmit={event => { event.preventDefault(); ask(input); }}><input aria-label="Öğrenme koçuna soru yaz" value={input} onChange={event => setInput(event.target.value)} placeholder="Örn. Branch node'u ne zaman kullanılır?" /><button className="primary-button compact" type="submit" disabled={!input.trim()}><Send size={14} /> Sor</button></form></div>
    <div className="coach-footer"><span><Sparkles size={13} /> Yerel prototip · ileride gerçek Tutor endpoint’i ile değiştirilebilir</span><button className="text-button" onClick={() => onOpenLesson(wrongTopics.length ? "blueprint-intro" : "input")}>Önerilen dersi aç <ArrowRight size={14} /></button></div>
  </section>;
}
