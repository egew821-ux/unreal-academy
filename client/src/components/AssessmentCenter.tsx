import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, CheckCircle2, CircleHelp, RotateCcw, Target, X } from "lucide-react";

type AssessmentQuestion = { id: string; type: string; topic: string; question: string; answers: string[]; correct: number; explanation: string; lessonId: string; }; 
type AssessmentHistory = { correct: number; total: number; wrongTopics: string[]; attempts: number };

const questions: AssessmentQuestion[] = [
  { id: "branch-condition", type: "Node tanıma", topic: "Blueprint Temelleri", question: "Branch node’unun Condition pini hangi tür değeri bekler?", answers: ["Vector", "Boolean", "String", "Transform"], correct: 1, explanation: "Branch, Boolean değeri True veya False execution çıkışına ayırır.", lessonId: "blueprint-intro" },
  { id: "input-context", type: "Hata bulma", topic: "Enhanced Input", question: "Input Action event’i çalışmıyor. Action doğru Mapping Context’te fakat BeginPlay’de local player’a eklenmemiş. En olası çözüm nedir?", answers: ["Material Instance oluşturmak", "Add Mapping Context kullanmak", "Timeline eklemek", "NavMeshBoundsVolume eklemek"], correct: 1, explanation: "Enhanced Input Mapping Context, local player subsystem’e eklenmeden action event’i beklenen şekilde tetiklenmez.", lessonId: "input" },
  { id: "timeline-scenario", type: "Senaryo", topic: "Timeline", question: "Bir kapı açılırken değerin 0’dan 90 dereceye yumuşak geçmesi gerekiyor. En doğru akış hangisidir?", answers: ["Branch → Print String", "Timeline Float → Lerp/Rotator → Set Relative Rotation", "For Loop → Destroy Actor", "Cast To → Add to Viewport"], correct: 1, explanation: "Timeline zaman boyunca değer üretir; bu değer rotasyon interpolasyonu üzerinden kapıya uygulanır.", lessonId: "blueprint-intro" },
  { id: "widget-flow", type: "Blueprint akışı", topic: "UMG", question: "Widget Blueprint oluşturuluyor ancak görünmüyor. Aşağıdaki akışta hangi adım eksiktir? Create Widget → Return Value → ?", answers: ["Add to Viewport", "Get Blackboard Value", "Break Hit Result", "Set Relative Rotation"], correct: 0, explanation: "Create Widget instance üretir; görünmesi için Add to Viewport veya Add to Player Screen ile eklenmesi gerekir.", lessonId: "ui" },
  { id: "blackboard", type: "Doğru / Yanlış", topic: "AI", question: "Blackboard, AI Controller ile Behavior Tree arasında hedef Actor gibi çalışma zamanı verilerini taşımak için kullanılabilir.", answers: ["Doğru", "Yanlış"], correct: 0, explanation: "Blackboard key’leri AI davranışının çalışma zamanı durumunu ve hedeflerini taşımak için kullanılır.", lessonId: "ai" },
  { id: "line-trace", type: "Uygulama değerlendirmesi", topic: "Etkileşim", question: "Line Trace sonucunda etkileşim hedefini bulduktan sonra yalnızca Return Value kontrol etmek yerine Out Hit neden okunur?", answers: ["Çünkü Out Hit vurulan Actor, konum ve normal gibi detayları taşır", "Çünkü Return Value her zaman String döndürür", "Çünkü Line Trace yalnızca UI’da çalışır", "Çünkü Out Hit ışık yoğunluğunu değiştirir"], correct: 0, explanation: "Return Value sorgunun başarılı olup olmadığını belirtir; Out Hit ise hit result ayrıntılarını taşır.", lessonId: "input" },
  { id: "lumen", type: "Teknik terim", topic: "Lighting", question: "Unreal Engine 5’te dinamik global illumination ve reflection için kullanılan sistem hangisidir?", answers: ["Niagara", "UMG", "Lumen", "MetaSounds"], correct: 2, explanation: "Lumen, UE5’in dinamik global illumination ve reflection çözümüdür.", lessonId: "lighting" },
  { id: "save-slot", type: "Hata bulma", topic: "Save Game", question: "Save Game to Slot ve Load Game from Slot aynı veriyi bulamıyor. İlk kontrol edilmesi gereken nedir?", answers: ["İki akışın Slot Name değerleri", "Widget anchor ayarı", "Niagara Bounds", "Animation State Machine rengi"], correct: 0, explanation: "Kayıt ve yükleme akışlarının aynı slot adını kullanması gerekir.", lessonId: "save" },
];

const STORAGE_KEY = "unreal-academy-assessment-center-v1";
function readHistory(): AssessmentHistory { try { const value = window.localStorage.getItem(STORAGE_KEY); return value ? JSON.parse(value) : { correct: 0, total: 0, wrongTopics: [], attempts: 0 }; } catch { return { correct: 0, total: 0, wrongTopics: [], attempts: 0 }; } }

export function AssessmentCenter({ onOpenLesson }: { onOpenLesson: (id: string) => void }) {
  const [mode, setMode] = useState<"exam" | "review">("exam");
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<number | null>(null);
  const [sessionScore, setSessionScore] = useState(0);
  const [wrongInSession, setWrongInSession] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);
  const [history, setHistory] = useState<AssessmentHistory>(readHistory);
  useEffect(() => {
    const syncAssessment = (event: Event) => {
      const remote = (event as CustomEvent<AssessmentHistory>).detail;
      if (!remote || typeof remote !== "object") return;
      setHistory(current => ({
        correct: Math.max(current.correct, remote.correct ?? 0),
        total: Math.max(current.total, remote.total ?? 0),
        wrongTopics: Array.from(new Set([...current.wrongTopics, ...(Array.isArray(remote.wrongTopics) ? remote.wrongTopics.filter((item): item is string => typeof item === "string") : [])])),
        attempts: Math.max(current.attempts, remote.attempts ?? 0),
      }));
    };
    window.addEventListener("unreal-academy-assessment-sync", syncAssessment);
    return () => window.removeEventListener("unreal-academy-assessment-sync", syncAssessment);
  }, []);
  const reviewTopics = useMemo(() => Array.from(new Set(history.wrongTopics)), [history.wrongTopics]);
  const activeQuestions = mode === "review" && reviewTopics.length ? questions.filter(question => reviewTopics.includes(question.topic)) : questions;
  const current = activeQuestions[index] ?? activeQuestions[0] ?? questions[0];
  const selectAnswer = (selected: number) => { if (answer !== null) return; setAnswer(selected); if (selected === current.correct) setSessionScore(score => score + 1); else setWrongInSession(items => Array.from(new Set([...items, current.topic]))); };
  const finish = () => { const correct = sessionScore; const next = { correct: history.correct + correct, total: history.total + activeQuestions.length, wrongTopics: Array.from(new Set([...history.wrongTopics, ...wrongInSession])), attempts: history.attempts + 1 }; setHistory(next); window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); window.dispatchEvent(new CustomEvent("unreal-academy-assessment-updated", { detail: next })); setFinished(true); };
  const next = () => { if (index >= activeQuestions.length - 1) finish(); else { setIndex(value => value + 1); setAnswer(null); } };
  const reset = () => { setIndex(0); setAnswer(null); setSessionScore(0); setWrongInSession([]); setFinished(false); };
  const startReview = () => { setMode("review"); reset(); };
  const accuracy = history.total ? Math.round((history.correct / history.total) * 100) : 0;

  return <section className="panel assessment-center" id="assessment"><div className="section-heading"><div><p className="eyebrow"><Target size={13} /> ASSESSMENT CENTER</p><h2>Ezber değil, sistem kurma becerini ölç</h2><p className="section-subtitle">Node tanıma, hata bulma, akış yorumlama ve senaryo soruları ile öğrendiğini doğrula.</p></div><div className="assessment-score"><strong>{accuracy}%</strong><span>genel doğruluk</span></div></div><div className="assessment-tabs"><button className={mode === "exam" ? "selected" : ""} onClick={() => { setMode("exam"); reset(); }}>Kapsamlı sınav</button><button className={mode === "review" ? "selected" : ""} onClick={startReview} disabled={!reviewTopics.length}>Zayıf konuları tekrar et</button></div>{finished ? <div className="assessment-result"><CheckCircle2 size={30} /><p className="eyebrow">DEĞERLENDİRME TAMAMLANDI</p><h3>{sessionScore} / {activeQuestions.length} doğru</h3><p>{sessionScore === activeQuestions.length ? "Bu oturumdaki tüm soruları doğru yanıtladın." : "Yanlış yaptığın konular kaydedildi; tekrar modunda yeniden çalışabilirsin."}</p><div className="assessment-result-actions"><button className="outline-button" onClick={reset}><RotateCcw size={14} /> Tekrar çöz</button>{reviewTopics.length > 0 && <button className="primary-button compact" onClick={startReview}>Zayıf konuları tekrar et <ArrowRight size={14} /></button>}</div></div> : <div className="assessment-layout"><div className="assessment-progress"><div><span>{mode === "review" ? "TEKRAR OTURUMU" : "SINAV OTURUMU"}</span><b>{index + 1} / {activeQuestions.length}</b></div><div className="assessment-track"><span style={{ width: `${((index + 1) / activeQuestions.length) * 100}%` }} /></div><div className="assessment-history"><span><Check size={13} /> {history.correct} doğru</span><span><CircleHelp size={13} /> {history.attempts} oturum</span></div></div><article className="assessment-question"><div className="assessment-question-meta"><span>{current.type}</span><b>{current.topic}</b></div><h3>{current.question}</h3><div className="assessment-answers">{current.answers.map((item, itemIndex) => <button key={item} className={answer === itemIndex ? itemIndex === current.correct ? "correct" : "wrong" : answer !== null && itemIndex === current.correct ? "correct" : ""} onClick={() => selectAnswer(itemIndex)}><span>{String.fromCharCode(65 + itemIndex)}</span>{item}{answer !== null && itemIndex === current.correct && <Check size={15} />}{answer === itemIndex && itemIndex !== current.correct && <X size={15} />}</button>)}</div>{answer !== null && <div className={`assessment-feedback ${answer === current.correct ? "correct" : "wrong"}`}><b>{answer === current.correct ? "Doğru." : "Bu cevap doğru değil."}</b> {current.explanation}</div>}<div className="assessment-actions"><button className="text-button" onClick={() => onOpenLesson(current.lessonId)}>Konuyu tekrar aç <ArrowRight size={14} /></button>{answer !== null && <button className="primary-button compact" onClick={next}>{index >= activeQuestions.length - 1 ? "Sonucu gör" : "Sonraki soru"} <ArrowRight size={14} /></button>}</div></article></div>}<div className="assessment-review"><div><b>Tekrar önerileri</b><span>{reviewTopics.length ? reviewTopics.join(" · ") : "Henüz yanlış konu kaydı yok"}</span></div>{reviewTopics.length > 0 && <button className="text-button" onClick={startReview}>Tekrar oturumunu başlat <ArrowRight size={14} /></button>}</div></section>;
}
