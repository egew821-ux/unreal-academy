import { useState } from 'react'

export type LearningGoal = 'blueprint' | 'horror' | 'level-design' | 'ui' | 'ai' | 'optimization'
export type StudentPlan = {
  level: 'new' | 'some' | 'experienced'
  usedBlueprint: boolean
  goal: LearningGoal
  weeklyHours: 2 | 5 | 8
  program: 'core' | 'horror'
  createdAt: string
}

const goals: { id: LearningGoal; label: string; description: string }[] = [
  { id: 'blueprint', label: 'Blueprint öğrenmek', description: 'Oyun mantığını görsel betiklerle kur' },
  { id: 'horror', label: 'Korku oyunu yapmak', description: 'Atmosfer, etkileşim ve düşman akışı üret' },
  { id: 'level-design', label: 'Level design', description: 'Oynanabilir sahneler ve blockout hazırla' },
  { id: 'ui', label: 'Kullanıcı arayüzü', description: 'UMG ile oyun içi ekranlar oluştur' },
  { id: 'ai', label: 'AI sistemleri', description: 'Algılama, takip ve Behavior Tree kur' },
  { id: 'optimization', label: 'Performans ve yayın', description: 'Oyunu profille ve paketle' },
]

export const goalLabels: Record<LearningGoal, string> = Object.fromEntries(goals.map(goal => [goal.id, goal.label])) as Record<LearningGoal, string>
export const recommendedLessonIds: Record<LearningGoal, string> = { blueprint: 'blueprint-basics', horror: 'level-design', 'level-design': 'level-design', ui: 'umg', ai: 'ai-perception', optimization: 'packaging' }
export const recommendedProjectIds: Record<LearningGoal, string> = { blueprint: 'door', horror: 'horror', 'level-design': 'first-room', ui: 'health-ui', ai: 'ai-follow', optimization: 'first-room' }

export default function OnboardingWizard({ onComplete, onSkip }: { onComplete: (plan: StudentPlan) => void; onSkip: () => void }) {
  const [level, setLevel] = useState<StudentPlan['level']>('new')
  const [usedBlueprint, setUsedBlueprint] = useState(false)
  const [goal, setGoal] = useState<LearningGoal>('blueprint')
  const [weeklyHours, setWeeklyHours] = useState<StudentPlan['weeklyHours']>(5)
  const [program, setProgram] = useState<StudentPlan['program']>('core')

  return <div className="onboarding-backdrop"><section className="onboarding-dialog" role="dialog" aria-modal="true" aria-labelledby="onboarding-title">
    <div className="eyebrow">UNREAL ACADEMY · İLK ADIM</div>
    <h2 id="onboarding-title">Sana uygun öğrenme planını kuralım.</h2>
    <p className="onboarding-lead">Yanıtların cihazında saklanır ve başlangıç dersini, günlük hedefini, ilk projeni seçmemize yardım eder.</p>
    <div className="onboarding-grid">
      <label>UE5 seviyen<select value={level} onChange={event => setLevel(event.target.value as StudentPlan['level'])}><option value="new">Yeni başlıyorum</option><option value="some">Editörü kullandım</option><option value="experienced">Blueprint deneyimim var</option></select></label>
      <label>Blueprint kullandın mı?<select value={String(usedBlueprint)} onChange={event => setUsedBlueprint(event.target.value === 'true')}><option value="false">Henüz kullanmadım</option><option value="true">Evet, temel deneyimim var</option></select></label>
      <label>Haftalık çalışma hedefi<select value={weeklyHours} onChange={event => setWeeklyHours(Number(event.target.value) as StudentPlan['weeklyHours'])}><option value={2}>2 saat</option><option value={5}>5 saat</option><option value={8}>8 saat</option></select></label>
      <label>Program<select value={program} onChange={event => setProgram(event.target.value as StudentPlan['program'])}><option value="core">Unreal Engine temelleri</option><option value="horror">Horror Game Developer</option></select></label>
    </div>
    <fieldset className="goal-options"><legend>Öncelikli hedefin</legend><div>{goals.map(item => <button key={item.id} type="button" className={goal === item.id ? 'goal-option selected' : 'goal-option'} aria-pressed={goal === item.id} onClick={() => setGoal(item.id)}><b>{item.label}</b><small>{item.description}</small></button>)}</div></fieldset>
    <footer><button className="text-btn" onClick={onSkip}>Şimdilik geç</button><button className="primary-btn" onClick={() => onComplete({ level, usedBlueprint, goal, weeklyHours, program, createdAt: new Date().toISOString() })}>Planımı oluştur <span>→</span></button></footer>
  </section></div>
}
