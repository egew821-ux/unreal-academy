import type { LessonStatus } from './domain'

export type MilestoneProgressInput = { status: Record<string, LessonStatus>; projects: Record<string, boolean[]>; quizBest: number }
type Requirement = { kind: 'lesson'; id: string; title: string } | { kind: 'project'; id: string; task: number; title: string } | { kind: 'quiz'; score: number; title: string }
type Milestone = { id: string; title: string; description: string; requirements: Requirement[] }

export const milestones: Milestone[] = [
  { id: 'first-room', title: 'İlk oynanabilir sahne', description: 'Editör araçlarını kullanıp dolaşılabilir bir blockout seviyesi hazırla.', requirements: [
    { kind: 'lesson', id: 'ue-intro', title: 'Unreal Engine’e giriş dersini tamamla' },
    { kind: 'lesson', id: 'editor-viewport', title: 'Viewport ve Outliner dersini tamamla' },
    { kind: 'lesson', id: 'actor-transform', title: 'Actor ve Transform dersini tamamla' },
    { kind: 'lesson', id: 'level-design', title: 'Level Design dersini tamamla' },
    { kind: 'project', id: 'first-room', task: 0, title: 'İlk 3D sahne projesini başlat' },
    { kind: 'project', id: 'first-room', task: 1, title: 'Blockout ve başlangıç noktasını kur' },
  ] },
  { id: 'interactive-blueprint', title: 'Etkileşimli Blueprint', description: 'Input, Branch ve değişkenlerle test edilebilir bir kapı davranışı kur.', requirements: [
    { kind: 'lesson', id: 'blueprint-basics', title: 'Blueprint temellerini tamamla' },
    { kind: 'lesson', id: 'enhanced-input', title: 'Enhanced Input dersini tamamla' },
    { kind: 'lesson', id: 'variables-branch', title: 'Değişkenler ve Branch dersini tamamla' },
    { kind: 'project', id: 'door', task: 0, title: 'BP_InteractiveDoor oluştur' },
    { kind: 'project', id: 'door', task: 1, title: 'E inputunu ve açık/kapalı durumunu bağla' },
    { kind: 'project', id: 'door', task: 2, title: 'Timeline animasyonunu iki yönde test et' },
    { kind: 'quiz', score: 70, title: 'Quiz’de en az 70% al' },
  ] },
  { id: 'game-feedback', title: 'Arayüz ve atmosfer', description: 'Oyuncuya geri bildirim veren UI, ışık, efekt ve ses katmanları oluştur.', requirements: [
    { kind: 'lesson', id: 'umg', title: 'UMG dersini tamamla' },
    { kind: 'lesson', id: 'lighting', title: 'Lighting ve Lumen dersini tamamla' },
    { kind: 'lesson', id: 'niagara', title: 'Niagara dersini tamamla' },
    { kind: 'lesson', id: 'metasounds', title: 'MetaSounds dersini tamamla' },
    { kind: 'project', id: 'health-ui', task: 0, title: 'Sağlık widget’ını oluştur' },
  ] },
  { id: 'ai-release', title: 'AI ve paketli prototip', description: 'AI takibini, kayıt akışını ve editör dışı build testini doğrula.', requirements: [
    { kind: 'lesson', id: 'ai-perception', title: 'AI Perception dersini tamamla' },
    { kind: 'lesson', id: 'save-game', title: 'Save Game dersini tamamla' },
    { kind: 'lesson', id: 'packaging', title: 'Packaging dersini tamamla' },
    { kind: 'project', id: 'ai-follow', task: 0, title: 'NavMesh alanını hazırla' },
    { kind: 'project', id: 'ai-follow', task: 1, title: 'AI Perception hedefini kaydet' },
    { kind: 'project', id: 'ai-follow', task: 2, title: 'Behavior Tree Move To’yu test et' },
    { kind: 'quiz', score: 75, title: 'Quiz’de en az 75% al' },
  ] },
]

export function evaluateMilestones(input: MilestoneProgressInput) {
  return milestones.map(milestone => {
    const requirements = milestone.requirements.map(requirement => {
      const completed = requirement.kind === 'lesson'
        ? input.status[requirement.id] === 'completed'
        : requirement.kind === 'project'
          ? Boolean(input.projects[requirement.id]?.[requirement.task])
          : input.quizBest >= requirement.score
      return { ...requirement, completed }
    })
    const completedCount = requirements.filter(requirement => requirement.completed).length
    return { ...milestone, requirements, completedCount, total: requirements.length, completed: completedCount === requirements.length }
  })
}
