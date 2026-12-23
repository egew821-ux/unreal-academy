import { useMemo } from "react";
import { BarChart3, CheckCircle2, Clock3, Target, TrendingUp } from "lucide-react";

type AnalyticsLesson = { id: string; title: string; module: string };
type StudyRecord = { totalSeconds: number; todaySeconds: number; date: string; daily: Record<string, number> };
type AssessmentHistory = { correct: number; total: number; wrongTopics: string[]; attempts: number };

type LearningAnalyticsProps = {
  lessons: AnalyticsLesson[];
  progress: Record<string, number>;
  study: StudyRecord;
  completedProjects: number;
};

const ASSESSMENT_KEY = "unreal-academy-assessment-center-v1";
const fallbackHistory: AssessmentHistory = { correct: 0, total: 0, wrongTopics: [], attempts: 0 };

function readHistory(): AssessmentHistory {
  if (typeof window === "undefined") return fallbackHistory;
  try { return JSON.parse(window.localStorage.getItem(ASSESSMENT_KEY) ?? JSON.stringify(fallbackHistory)) as AssessmentHistory; } catch { return fallbackHistory; }
}
function dayKey(date: Date) { return date.toISOString().slice(0, 10); }
function formatMinutes(seconds: number) { const minutes = Math.floor(seconds / 60); return minutes >= 60 ? `${Math.floor(minutes / 60)}s ${minutes % 60}dk` : `${minutes} dk`; }

export function LearningAnalytics({ lessons, progress, study, completedProjects }: LearningAnalyticsProps) {
  const history = readHistory();
  const completedLessons = lessons.filter(lesson => (progress[lesson.id] ?? 0) >= 100).length;
  const completionRate = lessons.length ? Math.round((completedLessons / lessons.length) * 100) : 0;
  const accuracy = history.total ? Math.round((history.correct / history.total) * 100) : 0;
  const week = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const date = new Date(); date.setHours(12, 0, 0, 0); date.setDate(date.getDate() - (6 - index));
    const key = dayKey(date);
    const seconds = study.daily?.[key] ?? (key === study.date ? study.todaySeconds : 0);
    return { key, seconds, label: ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"][date.getDay() === 0 ? 6 : date.getDay() - 1] };
  }), [study]);
  const maxSeconds = Math.max(1, ...week.map(day => day.seconds));
  const modules = useMemo(() => {
    const grouped = new Map<string, { completed: number; total: number }>();
    lessons.forEach(lesson => { const current = grouped.get(lesson.module) ?? { completed: 0, total: 0 }; current.total += 1; if ((progress[lesson.id] ?? 0) >= 100) current.completed += 1; grouped.set(lesson.module, current); });
    return Array.from(grouped, ([name, value]) => ({ name, ...value, percent: Math.round((value.completed / value.total) * 100) }));
  }, [lessons, progress]);
  const nextLesson = lessons.find(lesson => (progress[lesson.id] ?? 0) < 100);
  const strongestDay = week.reduce((best, day) => day.seconds > best.seconds ? day : best, week[0]);

  return <section className="panel learning-analytics" id="learning-analytics">
    <div className="section-heading"><div><p className="eyebrow"><BarChart3 size={13} /> ÖĞRENME ANALİTİĞİ</p><h2>Gerçek çalışma verini oku</h2><p className="section-subtitle">Bu cihazda kaydedilen süre, ders ve assessment sonuçlarından hesaplanır; demo veri kullanılmaz.</p></div><span className="analytics-local">LOCAL / DEVICE</span></div>
    <div className="analytics-metrics"><article><span><CheckCircle2 size={14} /> Ders tamamlama</span><strong>%{completionRate}</strong><small>{completedLessons} / {lessons.length} ders</small></article><article><span><Clock3 size={14} /> Toplam çalışma</span><strong>{formatMinutes(study.totalSeconds)}</strong><small>bu cihazda kayıtlı</small></article><article><span><Target size={14} /> Assessment doğruluğu</span><strong>{history.total ? `%${accuracy}` : "—"}</strong><small>{history.total ? `${history.attempts} oturum` : "Henüz oturum yok"}</small></article><article><span><TrendingUp size={14} /> Proje ilerlemesi</span><strong>{completedProjects}</strong><small>tamamlanan proje</small></article></div>
    <div className="analytics-layout"><div className="analytics-chart"><div className="analytics-subheading"><b>Son 7 gün çalışma ritmi</b><span>{formatMinutes(week.reduce((sum, day) => sum + day.seconds, 0))}</span></div><div className="analytics-bars" aria-label="Son 7 gün cihaz içi çalışma süresi grafiği">{week.map(day => <div className="analytics-bar-column" key={day.key}><div className="analytics-bar-track"><span style={{ height: `${day.seconds ? Math.max(5, Math.round((day.seconds / maxSeconds) * 100)) : 0}%` }} title={`${day.label}: ${formatMinutes(day.seconds)}`} /></div><small>{day.label}</small></div>)}</div><p className="analytics-note">{strongestDay.seconds ? `En yoğun gün: ${strongestDay.label} · ${formatMinutes(strongestDay.seconds)}` : "Henüz çalışma kaydı yok; timer başlattığında grafik dolacaktır."}</p></div><div className="analytics-modules"><div className="analytics-subheading"><b>Modül görünümü</b><span>{modules.length} modül</span></div>{modules.slice(0, 6).map(module => <div className="module-analytic" key={module.name}><div><span>{module.name.replace(/^Modül \d+ · /, "")}</span><b>%{module.percent}</b></div><div className="analytics-progress"><span style={{ width: `${module.percent}%` }} /></div></div>)}</div></div>
    <div className="analytics-recommendation"><div><p className="eyebrow">SONRAKİ ÖNERİ</p><b>{nextLesson ? nextLesson.title : "Tüm dersler tamamlandı"}</b><span>{nextLesson ? `${nextLesson.module} · ${progress[nextLesson.id] ?? 0}% tamamlandı` : "Yeni bir proje veya tekrar oturumu başlatabilirsin."}</span></div><span className="analytics-insight">{history.wrongTopics?.length ? `${history.wrongTopics.length} zayıf konu tekrar bekliyor` : "Assessment verisi biriktikçe öneriler netleşir"}</span></div>
  </section>;
}
