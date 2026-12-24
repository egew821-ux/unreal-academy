import { useMemo, useState } from "react";
import { ArrowRight, Check, Clock3, Crosshair, Flag, Layers3, RotateCcw, Sparkles } from "lucide-react";

type Lesson = { id: string; title: string; module: string; progress?: number };

type TodayCommandCenterProps = {
  lessons: Lesson[];
  progress: Record<string, number>;
  studyMinutes: number;
  onOpenLesson: (lesson: Lesson) => void;
};

const STORAGE_KEY = "unreal-academy-today-command-v1";

type SavedState = { date: string; done: string[] };

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function readState(): SavedState {
  if (typeof window === "undefined") return { date: todayKey(), done: [] };
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null") as SavedState | null;
    return parsed?.date === todayKey() ? parsed : { date: todayKey(), done: [] };
  } catch {
    return { date: todayKey(), done: [] };
  }
}

export function TodayCommandCenter({ lessons, progress, studyMinutes, onOpenLesson }: TodayCommandCenterProps) {
  const nextLesson = useMemo(
    () => lessons.find(lesson => (progress[lesson.id] ?? lesson.progress ?? 0) < 100) ?? lessons[0],
    [lessons, progress],
  );
  const [state, setState] = useState<SavedState>(() => readState());
  const tasks = [
    { id: "learn", eyebrow: "ÖĞREN", title: nextLesson?.title ?? "Bir ders seç", detail: nextLesson ? `${nextLesson.module} · 25 dk odaklı çalışma` : "Müfredatını gözden geçir", icon: Layers3 },
    { id: "build", eyebrow: "ÜRET", title: "Dersi küçük bir prototipe çevir", detail: "Blueprint’i kur, Compile et ve bir ekran görüntüsü al.", icon: Crosshair },
    { id: "review", eyebrow: "DOĞRULA", title: "Çıktını gözden geçir", detail: "Bir bug notu yaz ve sonraki oturum için tek hedef bırak.", icon: Flag },
  ];
  const completed = tasks.filter(task => state.done.includes(task.id)).length;
  const toggleTask = (id: string) => {
    const done = state.done.includes(id) ? state.done.filter(item => item !== id) : [...state.done, id];
    const next = { date: todayKey(), done };
    setState(next);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };
  const reset = () => {
    const next = { date: todayKey(), done: [] };
    setState(next);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  return (
    <section className="today-command" aria-labelledby="today-command-title">
      <div className="today-command-heading">
        <div>
          <p className="eyebrow"><Sparkles size={13} /> BUGÜNÜN ÜRETİM PLANI</p>
          <h2 id="today-command-title">Öğrenme değil, çıktı odaklı ilerle</h2>
          <p>Bu oturumun sonunda elinde gösterebileceğin küçük bir Unreal çıktısı olsun.</p>
        </div>
        <div className="today-command-score"><strong>{completed}/{tasks.length}</strong><span>adım tamamlandı</span><small><Clock3 size={12} /> {studyMinutes} dk kayıtlı</small></div>
      </div>
      <div className="today-command-progress" aria-label={`Bugün ${completed} adımdan ${tasks.length} adım tamamlandı`}><span style={{ width: `${(completed / tasks.length) * 100}%` }} /></div>
      <div className="today-command-tasks">
        {tasks.map(task => {
          const Icon = task.icon;
          const done = state.done.includes(task.id);
          return <article className={`today-task ${done ? "is-done" : ""}`} key={task.id}>
            <button type="button" className="today-task-check" aria-label={`${task.title} görevini ${done ? "geri al" : "tamamla"}`} onClick={() => toggleTask(task.id)}>{done ? <Check size={15} /> : <span />}</button>
            <div className="today-task-copy"><span className="today-task-eyebrow"><Icon size={12} /> {task.eyebrow}</span><strong>{task.title}</strong><small>{task.detail}</small></div>
            {task.id === "learn" && nextLesson && <button type="button" className="today-task-action" onClick={() => onOpenLesson(nextLesson)} aria-label="Önerilen dersi aç"><ArrowRight size={15} /></button>}
          </article>;
        })}
      </div>
      <button type="button" className="today-command-reset" onClick={reset}><RotateCcw size={13} /> Bugünkü planı sıfırla</button>
    </section>
  );
}
