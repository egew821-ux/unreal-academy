import { useEffect, useMemo, useState } from "react";
import { ArrowRight, CalendarDays, Check, Clock3, Compass, Plus, Target, Trash2 } from "lucide-react";

type PlanTask = { id: string; title: string; focus: string; duration: number; done: boolean };
type PlannerState = { focus: string; weeklyGoal: number; selectedDays: string[]; tasks: PlanTask[] };

const KEY = "unreal-academy-weekly-sprint-v1";
const days = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
const focusOptions = ["Blueprint", "Level Design", "AI & Gameplay", "UI & Systems", "Environment Art"];
const starterTasks: PlanTask[] = [
  { id: "s-1", title: "Bir ders izle ve not çıkar", focus: "Blueprint", duration: 35, done: false },
  { id: "s-2", title: "Dersi küçük bir prototype'a çevir", focus: "AI & Gameplay", duration: 50, done: false },
  { id: "s-3", title: "Build'i test et ve bir bug düzelt", focus: "UI & Systems", duration: 30, done: false },
];
const initial: PlannerState = { focus: "Blueprint", weeklyGoal: 3, selectedDays: ["Pzt", "Çar", "Cmt"], tasks: starterTasks };

function load(): PlannerState {
  if (typeof window === "undefined") return initial;
  try { const parsed = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<PlannerState> | null; return { ...initial, ...parsed, tasks: parsed?.tasks?.length ? parsed.tasks : starterTasks }; } catch { return initial; }
}

export function WeeklySprintPlanner() {
  const [state, setState] = useState<PlannerState>(load);
  const [newTask, setNewTask] = useState("");
  const completed = state.tasks.filter(task => task.done).length;
  const totalMinutes = state.tasks.reduce((sum, task) => sum + task.duration, 0);
  const progress = Math.round((completed / Math.max(state.tasks.length, 1)) * 100);
  const focusTasks = useMemo(() => state.tasks.filter(task => task.focus === state.focus), [state.tasks, state.focus]);

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(state)); }, [state]);

  function toggleDay(day: string) { setState(current => ({ ...current, selectedDays: current.selectedDays.includes(day) ? current.selectedDays.filter(item => item !== day) : [...current.selectedDays, day] })); }
  function addTask() { const title = newTask.trim(); if (!title) return; setState(current => ({ ...current, tasks: [...current.tasks, { id: `custom-${Date.now()}`, title, focus: current.focus, duration: 30, done: false }] })); setNewTask(""); }

  return (
    <section className="weekly-planner" id="weekly-planner" aria-labelledby="weekly-planner-title">
      <div className="weekly-planner-heading"><div><p className="eyebrow"><Compass size={13} /> WEEKLY SPRINT PLANNER</p><h2 id="weekly-planner-title">Bu haftanın üretim planı</h2><p>Hedefini seç, çalışma günlerini kilitle ve her oturumu gerçek bir çıktıya bağla.</p></div><div className="planner-progress"><strong>{progress}%</strong><span>haftalık ilerleme</span></div></div>
      <div className="planner-layout">
        <div className="planner-main">
          <div className="planner-controls"><label><span>Bu haftanın odağı</span><select value={state.focus} onChange={event => setState(current => ({ ...current, focus: event.target.value }))}>{focusOptions.map(option => <option key={option}>{option}</option>)}</select></label><label><span>Oturum hedefi</span><select value={state.weeklyGoal} onChange={event => setState(current => ({ ...current, weeklyGoal: Number(event.target.value) }))}>{[2, 3, 4, 5, 6, 7].map(value => <option value={value} key={value}>{value} oturum</option>)}</select></label></div>
          <div className="planner-days"><span><CalendarDays size={14} /> Çalışma günleri</span><div>{days.map(day => <button type="button" key={day} className={state.selectedDays.includes(day) ? "selected" : ""} onClick={() => toggleDay(day)}>{day}</button>)}</div></div>
          <div className="planner-task-heading"><span>SPRINT GÖREVLERİ <small>{completed}/{state.tasks.length}</small></span><em><Clock3 size={13} /> {totalMinutes} dk planlandı</em></div>
          <div className="planner-task-list">{state.tasks.map(task => <button type="button" key={task.id} className={`planner-task ${task.done ? "done" : ""}`} onClick={() => setState(current => ({ ...current, tasks: current.tasks.map(item => item.id === task.id ? { ...item, done: !item.done } : item) }))}><span className="planner-task-check">{task.done && <Check size={13} />}</span><span><strong>{task.title}</strong><small>{task.focus} · {task.duration} dk</small></span><ArrowRight size={14} /></button>)}</div>
          <div className="planner-add"><input value={newTask} onChange={event => setNewTask(event.target.value)} onKeyDown={event => { if (event.key === "Enter") addTask(); }} placeholder="Sprint'e özel görev ekle..." /><button type="button" onClick={addTask}><Plus size={14} /> Ekle</button></div>
        </div>
        <aside className="planner-side"><div className="planner-side-card"><Target size={19} /><span className="eyebrow">BU HAFTANIN MİSYONU</span><strong>{state.focus} alanında görünür bir çıktı üret.</strong><p>{state.selectedDays.length ? `${state.selectedDays.join(" · ")} günleri için planlandı.` : "En az bir çalışma günü seç."}</p></div><div className="planner-focus"><span className="eyebrow">ODAK ALANINDA</span><strong>{focusTasks.length} görev</strong><small>{focusTasks.filter(task => task.done).length} tamamlandı</small><div><span style={{ width: `${focusTasks.length ? Math.round((focusTasks.filter(task => task.done).length / focusTasks.length) * 100) : 0}%` }} /></div></div><button type="button" className="planner-reset" onClick={() => setState(current => ({ ...current, tasks: starterTasks }))}><Trash2 size={13} /> Başlangıç planına dön</button></aside>
      </div>
    </section>
  );
}
