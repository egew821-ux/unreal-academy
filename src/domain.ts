export type LessonStatus = 'not_started' | 'in_progress' | 'completed' | 'needs_review'
export type ContentValidationResult = { valid: boolean; errors: string[]; warnings: string[] }
export type LessonDraftInput = {
  id: string
  title: string
  explanation: string
  objective: string
  steps: string[]
  artifact: string
  testSteps: string[]
  prerequisites: string[]
  tools: string[]
  deliverable: string
  criteria: string[]
  mistakes: string[]
  next?: string
  durationMinutes: number
  sources: string[]
  published?: boolean
}

export function statusAfterOpen(current?: LessonStatus): LessonStatus {
  return current ?? 'in_progress'
}

export function completeLessonStatus(statuses: Record<string, LessonStatus>, id: string) {
  return { ...statuses, [id]: 'completed' as const }
}

export function validateLesson(input: LessonDraftInput, knownLessonIds: string[]): ContentValidationResult {
  const errors: string[] = []
  const warnings: string[] = []
  if (!input.title.trim()) errors.push('Başlık eksik')
  if (!input.explanation.trim()) errors.push('Açıklama eksik')
  if (!input.objective.trim()) errors.push('Öğrenme hedefi eksik')
  if (input.steps.filter(step => step.trim()).length < 3) errors.push('En az üç uygulama adımı gerekli')
  if (!input.artifact.trim()) errors.push('Üretilecek asset veya Blueprint eksik')
  if (input.testSteps.filter(step => step.trim()).length < 3) errors.push('En az üç test adımı gerekli')
  if (!input.prerequisites.length) errors.push('Ön koşullar eksik')
  if (!input.deliverable.trim()) errors.push('Teslim kriteri yok')
  if (!input.criteria.length || input.criteria.every(item => !item.trim())) errors.push('Teslim kriteri yok')
  if (!input.sources.length) errors.push('Kaynak bağlantısı yok')
  for (const source of input.sources) {
    try {
      const url = new URL(source)
      if (url.protocol !== 'https:' && url.protocol !== 'http:') errors.push('Geçersiz URL')
    } catch { errors.push('Geçersiz URL') }
  }
  if (input.explanation.trim().length > 0 && input.explanation.trim().length < 120) errors.push('Açıklama en az 120 karakter olmalı')
  if (new Set(input.steps.map(step => step.trim().toLocaleLowerCase('tr'))).size !== input.steps.filter(Boolean).length) errors.push('Aynı adımın tekrar edilmesi')
  if (input.published && (!input.title.trim() || !input.steps.length)) errors.push('Yayında görünen ama içeriği boş ders')
  if (input.sources.length < 2) warnings.push('Kaynak sayısı az')
  if (!input.durationMinutes) warnings.push('Ders süresi girilmemiş')
  if (input.next && !knownLessonIds.includes(input.next)) warnings.push('Dersin sonraki dersi bulunamıyor')
  if (!input.tools.length) warnings.push('Araç listesi boş')
  if (!input.mistakes.length) warnings.push('Yaygın hata bölümü boş')
  return { valid: errors.length === 0, errors, warnings }
}

export function mergeProgress(local: Record<string, LessonStatus>, remote: Record<string, LessonStatus>) {
  const merged: Record<string, LessonStatus> = { ...remote }
  for (const [id, status] of Object.entries(local)) {
    if (status === 'completed' || !(id in merged)) merged[id] = status
    else if (merged[id] !== 'completed' && status === 'needs_review') merged[id] = status
  }
  return merged
}
