import { describe, expect, it } from 'vitest'
import { mergeProgress } from './merge-state'
import { getPublishedSnapshot, studentVisiblePayload, validateContent } from './router'
import type { StoredProgress } from './db/schema'

const progress = (overrides: Partial<StoredProgress> = {}): StoredProgress => ({
  status: {}, projects: {}, checkpoints: {}, evidence: {}, notes: {}, noteUpdatedAt: {}, activities: [],
  quizBest: 0, focusSeconds: 0, workDays: {}, ...overrides,
})

describe('remote progress merge', () => {
  it('keeps completed lessons, combines checklist flags, and deduplicates activities', () => {
    const merged = mergeProgress(
      progress({ status: { basics: 'completed' }, projects: { door: [true, false] }, activities: [{ id: 'event-1', title: 'Ders tamamlandı', time: '2026-12-20T10:00:00Z' }] }),
      progress({ status: { basics: 'in_progress', input: 'completed' }, projects: { door: [false, true] }, activities: [{ id: 'event-1', title: 'Ders tamamlandı', time: '2026-12-20T10:00:00Z' }] }),
    )

    expect(merged.status).toEqual({ basics: 'completed', input: 'completed' })
    expect(merged.projects.door).toEqual([true, true])
    expect(merged.activities).toHaveLength(1)
  })

  it('keeps the newest note and the best quiz score', () => {
    const merged = mergeProgress(
      progress({ notes: { basics: 'server note' }, noteUpdatedAt: { basics: '2026-12-20T10:00:00Z' }, quizBest: 75 }),
      progress({ notes: { basics: 'local note' }, noteUpdatedAt: { basics: '2026-12-21T10:00:00Z' }, quizBest: 90 }),
    )

    expect(merged.notes.basics).toBe('local note')
    expect(merged.quizBest).toBe(90)
  })

  it('keeps the latest onboarding plan and merges its dismissal across devices', () => {
    const merged = mergeProgress(
      progress({ onboarding: { level: 'new', usedBlueprint: false, goal: 'blueprint', weeklyHours: 2, program: 'core', createdAt: '2026-12-20T10:00:00.000Z' } }),
      progress({ onboarding: { level: 'some', usedBlueprint: true, goal: 'ai', weeklyHours: 8, program: 'horror', createdAt: '2026-12-21T10:00:00.000Z' }, onboardingDismissed: true }),
    )

    expect(merged.onboarding?.goal).toBe('ai')
    expect(merged.onboarding?.weeklyHours).toBe(8)
    expect(merged.onboardingDismissed).toBe(true)
  })
})

describe('server content validation', () => {
  it('removes quiz answer keys from public content and retains them for server grading', () => {
    const payload = { title: 'Branch', question: 'Branch neyi bekler?', answers: ['Boolean', 'Actor'], correctAnswer: 0, explanation: 'Koşul pinine Boolean bağlanır.' }
    const visible = studentVisiblePayload('quiz', payload)

    expect(visible).toEqual({ title: 'Branch', question: 'Branch neyi bekler?', answers: ['Boolean', 'Actor'], explanation: 'Koşul pinine Boolean bağlanır.' })
    expect(payload.correctAnswer).toBe(0)
  })

  it('serves the last published payload while an edited draft stays private', () => {
    const publishedAt = new Date('2026-12-20T10:00:00Z')
    const snapshot = getPublishedSnapshot({
      status: 'draft', version: 2, payload: { title: 'Taslak başlık' }, publishedVersion: 1,
      publishedPayload: { title: 'Yayındaki başlık' }, publishedAt, updatedAt: new Date('2026-12-21T10:00:00Z'),
    })
    const unpublishedDraft = getPublishedSnapshot({
      status: 'draft', version: 1, payload: { title: 'Özel taslak' }, publishedVersion: null,
      publishedPayload: null, publishedAt: null, updatedAt: new Date('2026-12-21T10:00:00Z'),
    })

    expect(snapshot).toMatchObject({ version: 1, payload: { title: 'Yayındaki başlık' }, updatedAt: publishedAt })
    expect(unpublishedDraft).toBeNull()
  })

  it('blocks incomplete published lessons and reports the missing fields', () => {
    const result = validateContent('lesson', { title: 'Kapı Blueprint’i', explanation: 'Kısa.', steps: [] })
    expect(result.valid).toBe(false)
    expect(result.errors).toContain('Öğrenme hedefi eksik')
    expect(result.errors).toContain('Kaynak bağlantısı yok')
  })

  it('allows complete lesson content and leaves optional quality gaps as warnings', () => {
    const result = validateContent('lesson', {
      title: 'Etkileşimli kapı', objective: 'E tuşuyla kapıyı açıp kapat.', explanation: 'Bir Actor Blueprint ile kapı davranışı kur. Enhanced Input Action, Boolean durum ve Branch akışını bağla. Timeline ile hareketi üret ve PIE içinde iki yönü de doğrula.',
      steps: ['BP_Door oluştur', 'E inputunu Branch ile bağla', 'Play in Editor ile test et'], tools: ['Blueprint Editor'],
      artifact: 'BP_Door Actor Blueprint', prerequisites: ['Blueprint temelleri'], testSteps: ['Compile et', 'PIE’da E’ye bas', 'İkinci basışta kapandığını doğrula'],
      deliverable: 'Açılıp kapanan kapı Blueprint’i', criteria: ['E tuşu iki durumu değiştirir'],
      sources: ['https://dev.epicgames.com/documentation/en-us/unreal-engine/blueprints-visual-scripting-in-unreal-engine'],
      durationMinutes: 25, commonMistakes: ['Input Mapping Context eklenmemiş'],
    })
    expect(result.valid).toBe(true)
    expect(result.errors).toEqual([])
    expect(result.warnings).toContain('Kaynak sayısı az')
  })
})
