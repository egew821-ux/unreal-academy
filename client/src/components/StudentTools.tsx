import { useEffect, useMemo, useState } from "react";
import {
  Award,
  Check,
  CheckCircle2,
  Clock3,
  FileText,
  ListChecks,
  Play,
  Square,
  Trophy,
} from "lucide-react";

export type StudentToolLesson = { id: string; title: string };
export type StudentToolProject = { title: string; tag: string; detail: string };

export type StudentToolsProps = {
  lessons: StudentToolLesson[];
  selectedLessonId?: string;
  projects: StudentToolProject[];
  completedLessons: number;
  totalLessons: number;
  completedProjects: string[];
  onToggleProject: (title: string) => void;
  quizScore: number;
  quizTotal: number;
  quizComplete: boolean;
  quizRecord: QuizRecord;
  onQuizRecordChange: (record: QuizRecord) => void;
  notes: Record<string, string>;
  onNotesChange: (notes: Record<string, string>) => void;
};

export type QuizRecord = { last: number; best: number; total: number };
export type StudyRecord = {
  totalSeconds: number;
  todaySeconds: number;
  date: string;
  daily: Record<string, number>;
};

const STORAGE = {
  notes: "unreal-academy-lesson-notes-v1",
  study: "unreal-academy-study-time-v1",
  tasks: "unreal-academy-project-tasks-v1",
  quiz: "unreal-academy-quiz-scores-v1",
};

const projectRequirements: Record<string, string[]> = {
  "İlk 3D sahnem": [
    "Third Person projesi oluştur",
    "Zemin ve üç Actor yerleştir",
    "PIE ile sahneyi test et",
  ],
  "Etkileşimli kapı": [
    "Kapı mesh'ini yerleştir",
    "Line Trace akışını kur",
    "E tuşu ile açılışı test et",
  ],
  "Basit korku oyunu": [
    "Atmosferik ışık kur",
    "Ses ve envanter ekle",
    "Düşman AI takip davranışını test et",
  ],
};

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const value = window.localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

function formatDuration(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return `${hours ? `${hours}s ` : ""}${minutes}dk ${secs.toString().padStart(2, "0")}sn`;
}

export function StudentTools({
  lessons,
  selectedLessonId,
  projects,
  completedLessons,
  totalLessons,
  completedProjects,
  onToggleProject,
  quizScore,
  quizTotal,
  quizComplete,
  quizRecord,
  onQuizRecordChange,
  notes,
  onNotesChange,
}: StudentToolsProps) {
  const [selectedNoteLesson, setSelectedNoteLesson] = useState(
    selectedLessonId ?? lessons[0]?.id ?? ""
  );
  const [study, setStudy] = useState<StudyRecord>(() =>
    readJson(STORAGE.study, {
      totalSeconds: 0,
      todaySeconds: 0,
      date: "",
      daily: {},
    })
  );
  const [running, setRunning] = useState(false);
  const [tasks, setTasks] = useState<Record<string, string[]>>(() =>
    readJson(STORAGE.tasks, {})
  );

  useEffect(() => {
    if (selectedLessonId) setSelectedNoteLesson(selectedLessonId);
  }, [selectedLessonId]);
  useEffect(() => {
    window.localStorage.setItem(STORAGE.study, JSON.stringify(study));
    window.dispatchEvent(
      new CustomEvent("unreal-academy-study-updated", { detail: study })
    );
  }, [study]);
  useEffect(() => {
    window.localStorage.setItem(STORAGE.tasks, JSON.stringify(tasks));
  }, [tasks]);
  useEffect(() => {
    const syncStudy = (event: Event) => {
      const detail = (event as CustomEvent<StudyRecord>).detail;
      if (detail && typeof detail.totalSeconds === "number") setStudy(detail);
    };
    window.addEventListener("unreal-academy-study-sync", syncStudy);
    return () =>
      window.removeEventListener("unreal-academy-study-sync", syncStudy);
  }, []);

  useEffect(() => {
    if (!running) return;
    const interval = window.setInterval(
      () =>
        setStudy(current => {
          const today = new Date().toISOString().slice(0, 10);
          const todaySeconds =
            current.date === today ? current.todaySeconds : 0;
          const daily = {
            ...(current.daily ?? {}),
            [today]: (current.daily?.[today] ?? 0) + 1,
          };
          return {
            totalSeconds: current.totalSeconds + 1,
            todaySeconds: todaySeconds + 1,
            date: today,
            daily,
          };
        }),
      1000
    );
    return () => window.clearInterval(interval);
  }, [running]);

  useEffect(() => {
    if (quizComplete)
      onQuizRecordChange({
        last: quizScore,
        best: Math.max(quizRecord.best, quizScore),
        total: quizTotal,
      });
  }, [quizComplete, quizScore, quizTotal]);

  const selectedLesson = lessons.find(
    lesson => lesson.id === selectedNoteLesson
  );
  const projectProgress = useMemo(
    () =>
      projects.map(project => {
        const requirements = projectRequirements[project.title] ?? [
          "Gereksinimleri planla",
          "Prototipi oluştur",
          "Çalışan sonucu doğrula",
        ];
        const done = tasks[project.title] ?? [];
        return {
          project,
          requirements,
          done,
          percent: Math.round((done.length / requirements.length) * 100),
        };
      }),
    [projects, tasks]
  );
  const earnedBadges = [
    completedLessons >= 1 ? "İlk ders" : null,
    completedLessons >= Math.max(3, Math.ceil(totalLessons * 0.25))
      ? "Düzenli öğrenci"
      : null,
    quizRecord.best >= Math.ceil(quizTotal * 0.8) ? "Quiz ustası" : null,
    projects.some(
      project =>
        (tasks[project.title] ?? []).length ===
        (projectRequirements[project.title] ?? []).length
    ) || completedProjects.length > 0
      ? "Proje üreticisi"
      : null,
  ].filter(Boolean) as string[];

  const toggleTask = (title: string, requirement: string) =>
    setTasks(current => {
      const currentTasks = current[title] ?? [];
      return {
        ...current,
        [title]: currentTasks.includes(requirement)
          ? currentTasks.filter(item => item !== requirement)
          : [...currentTasks, requirement],
      };
    });

  return (
    <section className="student-tools" aria-labelledby="student-tools-title">
      <div className="student-tools-heading">
        <div>
          <p className="eyebrow">KİŞİSEL ÖĞRENCİ ARAÇLARI</p>
          <h2 id="student-tools-title">Çalışmanı kaydet, ilerlemeni gör</h2>
        </div>
        <span className="student-storage-note">
          Hesap veya bu cihazda saklanır
        </span>
      </div>
      <div className="student-tools-grid">
        <article className="student-tool-card notes-tool">
          <div className="student-tool-title">
            <FileText size={16} />
            <h3>Ders notları</h3>
          </div>
          <label htmlFor="student-note-lesson">Ders seç</label>
          <select
            id="student-note-lesson"
            value={selectedNoteLesson}
            onChange={event => setSelectedNoteLesson(event.target.value)}
          >
            {lessons.map(lesson => (
              <option key={lesson.id} value={lesson.id}>
                {lesson.title}
              </option>
            ))}
          </select>
          <textarea
            aria-label={`${selectedLesson?.title ?? "Ders"} notu`}
            value={notes[selectedNoteLesson] ?? ""}
            onChange={event =>
              onNotesChange({
                ...notes,
                [selectedNoteLesson]: event.target.value,
              })
            }
            placeholder="Bu ders için kısa bir not yaz..."
          />
          <span className="student-tool-hint">
            {selectedLesson
              ? `${selectedLesson.title} için otomatik kaydedilir.`
              : "Bir ders seç."}
          </span>
        </article>
        <article className="student-tool-card timer-tool">
          <div className="student-tool-title">
            <Clock3 size={16} />
            <h3>Çalışma süresi</h3>
          </div>
          <strong className="study-timer">
            {formatDuration(study.totalSeconds)}
          </strong>
          <div className="study-today">
            Bugün <b>{formatDuration(study.todaySeconds)}</b>
          </div>
          <button
            type="button"
            className={running ? "outline-button" : "primary-button"}
            onClick={() => setRunning(value => !value)}
          >
            {running ? (
              <>
                <Square size={14} /> Oturumu durdur
              </>
            ) : (
              <>
                <Play size={14} fill="currentColor" /> Oturumu başlat
              </>
            )}
          </button>
        </article>
        <article className="student-tool-card badge-tool">
          <div className="student-tool-title">
            <Award size={16} />
            <h3>Rozetler</h3>
          </div>
          <div className="badge-summary">
            <strong>{earnedBadges.length}</strong>
            <span>/ 4 kazanıldı</span>
          </div>
          <div className="badge-list" aria-label="Kazanılan rozetler">
            {[
              "İlk ders",
              "Düzenli öğrenci",
              "Quiz ustası",
              "Proje üreticisi",
            ].map(badge => (
              <span
                key={badge}
                className={earnedBadges.includes(badge) ? "earned" : "locked"}
              >
                <Trophy size={12} /> {badge}
              </span>
            ))}
          </div>
        </article>
        <article className="student-tool-card quiz-tool">
          <div className="student-tool-title">
            <CheckCircle2 size={16} />
            <h3>Quiz skorların</h3>
          </div>
          <div className="quiz-score-row">
            <div>
              <small>Son skor</small>
              <strong>
                {quizRecord.last} / {quizRecord.total || quizTotal}
              </strong>
            </div>
            <div>
              <small>En iyi skor</small>
              <strong>
                {quizRecord.best} / {quizRecord.total || quizTotal}
              </strong>
            </div>
          </div>
          <span className="student-tool-hint">
            {quizComplete
              ? "Yeni skor kaydedildi."
              : "Quiz tamamlandığında skorun burada tutulur."}
          </span>
        </article>
      </div>
      <div className="student-projects">
        <div className="student-tool-title">
          <ListChecks size={16} />
          <h3>Proje checklist'leri</h3>
          <span className="student-tool-hint">
            Adımları işaretledikçe ilerleme kaydolur.
          </span>
        </div>
        <div className="student-project-grid">
          {projectProgress.length ? (
            projectProgress.map(({ project, requirements, done, percent }) => (
              <article className="student-project-card" key={project.title}>
                <div className="student-project-header">
                  <div>
                    <strong>{project.title}</strong>
                    <small>
                      {project.tag} · {done.length}/{requirements.length} adım ·{" "}
                      {percent}% tamamlandı
                    </small>
                  </div>
                  <button
                    type="button"
                    className={`project-check ${completedProjects.includes(project.title) ? "done" : ""}`}
                    aria-pressed={completedProjects.includes(project.title)}
                    aria-label={`${project.title} projesini ${completedProjects.includes(project.title) ? "tamamlanmadı olarak işaretle" : "tamamlandı olarak işaretle"}`}
                    onClick={() => onToggleProject(project.title)}
                  >
                    {completedProjects.includes(project.title) && (
                      <Check size={13} />
                    )}
                  </button>
                </div>
                <div
                  className="student-project-progress"
                  role="progressbar"
                  aria-label={`${project.title} ilerlemesi`}
                  aria-valuenow={percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <span style={{ width: `${percent}%` }} />
                </div>
                <div className="student-checklist">
                  {requirements.map(requirement => (
                    <label key={requirement}>
                      <input
                        type="checkbox"
                        checked={done.includes(requirement)}
                        onChange={() => toggleTask(project.title, requirement)}
                      />
                      <span>{requirement}</span>
                    </label>
                  ))}
                </div>
              </article>
            ))
          ) : (
            <p className="student-empty-state">
              Henüz yayınlanmış proje yok. Yeni projeler burada görünecek.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
