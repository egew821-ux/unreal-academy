import { ArrowRight, BookOpen, CheckCircle2, Circle, Flag, Target, Trophy } from "lucide-react";

type DashboardLesson = {
  id: string;
  title: string;
  module: string;
  duration: string;
  accent: string;
};

type ProgressDashboardProps = {
  lessons: DashboardLesson[];
  progress: Record<string, number>;
  onOpenLesson: (lesson: DashboardLesson) => void;
  onViewCurriculum: () => void;
};

const accentClass = (accent: string) => ["cyan", "blue", "violet", "orange", "green", "red"].includes(accent) ? accent : "cyan";

export function ProgressDashboard({ lessons, progress, onOpenLesson, onViewCurriculum }: ProgressDashboardProps) {
  const completed = lessons.filter(lesson => (progress[lesson.id] ?? 0) >= 100);
  const nextLesson = lessons.find(lesson => (progress[lesson.id] ?? 0) < 100) ?? lessons[lessons.length - 1];
  const activeLessons = lessons.filter(lesson => { const value = progress[lesson.id] ?? 0; return value > 0 && value < 100; });
  const completionRate = Math.round((completed.length / Math.max(lessons.length, 1)) * 100);
  const moduleRows = Array.from(new Map(lessons.map(lesson => [lesson.module, lesson])).entries()).slice(0, 4).map(([module, lesson]) => ({
    module: module.replace(/^Modül \d+ · /, ""),
    lesson,
    value: progress[lesson.id] ?? 0
  }));

  return <section className="progress-dashboard" aria-labelledby="progress-dashboard-title">
    <div className="dashboard-heading">
      <div>
        <p className="eyebrow">ÖĞRENCİ KONTROL PANELİ</p>
        <h2 id="progress-dashboard-title">İlerlemeni takip et</h2>
        <p className="dashboard-subtitle">Tamamlanan derslerini, aktif çalışmalarını ve sıradaki adımını tek yerde gör.</p>
      </div>
      <button className="outline-button dashboard-curriculum-button" onClick={onViewCurriculum}><BookOpen size={15} /> Müfredatı aç <ArrowRight size={14} /></button>
    </div>

    <div className="dashboard-stat-grid" aria-label="Öğrenci ilerleme özeti">
      <div className="dashboard-stat featured"><span className="dashboard-stat-icon cyan"><Target size={16} /></span><div><small>Genel ilerleme</small><strong>{completionRate}%</strong></div><span className="dashboard-stat-caption">{completed.length} / {lessons.length} ders tamamlandı</span></div>
      <div className="dashboard-stat"><span className="dashboard-stat-icon green"><CheckCircle2 size={16} /></span><div><small>Tamamlanan</small><strong>{completed.length}</strong></div><span className="dashboard-stat-caption">Açıkça tamamlanan ders</span></div>
      <div className="dashboard-stat"><span className="dashboard-stat-icon violet"><Flag size={16} /></span><div><small>Devam eden</small><strong>{activeLessons.length}</strong></div><span className="dashboard-stat-caption">Yarım bırakılan akış</span></div>
      <div className="dashboard-stat"><span className="dashboard-stat-icon orange"><Trophy size={16} /></span><div><small>Kalan ders</small><strong>{Math.max(lessons.length - completed.length, 0)}</strong></div><span className="dashboard-stat-caption">Sıradaki hedefin</span></div>
    </div>

    <div className="dashboard-body">
      <div className="dashboard-column">
        <div className="dashboard-block">
          <div className="dashboard-block-heading"><div><p className="eyebrow">SIRADAKİ ADIM</p><h3>{nextLesson ? nextLesson.title : "Müfredat tamamlandı"}</h3></div><span className="dashboard-next-badge">{nextLesson ? `${progress[nextLesson.id] ?? 0}%` : "100%"}</span></div>
          {nextLesson && <><p className="dashboard-next-meta">{nextLesson.module} · {nextLesson.duration}</p><div className="dashboard-progress-line"><span style={{ width: `${progress[nextLesson.id] ?? 0}%` }} /></div><button className="primary-button compact" onClick={() => onOpenLesson(nextLesson)}>{(progress[nextLesson.id] ?? 0) > 0 ? "Devam et" : "Derse başla"} <ArrowRight size={14} /></button></>}
        </div>
        <div className="dashboard-block">
          <div className="dashboard-block-heading"><div><p className="eyebrow">SON TAMAMLANANLAR</p><h3>Ders geçmişin</h3></div><CheckCircle2 size={17} className="dashboard-check-icon" /></div>
          {completed.length ? <div className="dashboard-completed-list">{completed.slice(-3).reverse().map(lesson => <button key={lesson.id} className="dashboard-completed-row" onClick={() => onOpenLesson(lesson)}><span className={`dashboard-lesson-dot ${accentClass(lesson.accent)}`}><CheckCircle2 size={14} /></span><span><b>{lesson.title}</b><small>{lesson.module}</small></span><ArrowRight size={14} /></button>)}</div> : <div className="dashboard-empty"><Circle size={17} /><span>Henüz tamamlanan ders yok. İlk dersi tamamladığında burada görünecek.</span></div>}
        </div>
      </div>
      <div className="dashboard-block dashboard-modules">
        <div className="dashboard-block-heading"><div><p className="eyebrow">MODÜL DURUMU</p><h3>Yol haritası</h3></div><button className="text-button" onClick={onViewCurriculum}>Tümü <ArrowRight size={13} /></button></div>
        <div className="dashboard-module-list">{moduleRows.map(row => <button key={row.module} className="dashboard-module-row" onClick={() => onOpenLesson(row.lesson)}><span className={`dashboard-module-number ${accentClass(row.lesson.accent)}`}>{row.lesson.module.match(/\d+/)?.[0]?.padStart(2, "0") ?? "01"}</span><span className="dashboard-module-info"><b>{row.module}</b><small>{row.value >= 100 ? "Tamamlandı" : row.value > 0 ? "Devam ediyor" : "Başlanmadı"}</small><span className="dashboard-progress-line"><i style={{ width: `${row.value}%` }} /></span></span><strong>{row.value}%</strong></button>)}</div>
      </div>
    </div>
  </section>;
}
