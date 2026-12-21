import { describe, expect, it } from 'vitest'
import { completeLessonStatus, mergeProgress, statusAfterOpen, validateLesson } from './domain'
import { lessonQuality } from './lesson-quality'

const goodLesson = {
  id: 'door', title: 'Etkileşimli kapı', explanation: 'Oyuncu etkileşimi için bir Actor Blueprint oluştur. Enhanced Input eylemini Boolean durumuna ve Branch akışına bağla. Timeline ile kapıyı hareket ettir ve sonucu Play in Editor içinde doğrula.',
  objective: 'E ile açılıp kapanan bir kapı Blueprint’i üret.', steps: ['Blueprint Class oluştur.', 'Input Action bağla.', 'Play in Editor ile test et.'],
  artifact: 'BP_InteractiveDoor', testSteps: ['Compile et.', 'PIE’da E tuşuna bas.', 'Kapının iki durumda da çalıştığını doğrula.'], prerequisites: ['Blueprint temelleri'],
  tools: ['Blueprint Editor'], deliverable: 'Açılıp kapanan kapı Blueprint’i.', criteria: ['Compile başarılı.'], mistakes: ['Input context eklenmemiş.'],
  next: 'lighting', durationMinutes: 30, sources: ['https://dev.epicgames.com/documentation/en-us/unreal-engine/blueprints-visual-scripting-in-unreal-engine'],
}

describe('lesson progress', () => {
  it('provides an asset and editor verification steps for all sixteen core lessons', () => {
    expect(Object.keys(lessonQuality)).toHaveLength(16)
    for (const lesson of Object.values(lessonQuality)) {
      expect(lesson.explanation?.trim().length).toBeGreaterThan(160)
      expect(lesson.steps?.length).toBeGreaterThanOrEqual(4)
      expect(lesson.prerequisites?.length).toBeGreaterThan(0)
      expect(lesson.artifact?.trim().length).toBeGreaterThan(0)
      expect(lesson.testSteps?.length).toBeGreaterThanOrEqual(3)
      expect(lesson.criteria?.length).toBeGreaterThanOrEqual(3)
      expect(lesson.mistakes?.length).toBeGreaterThanOrEqual(2)
    }
  })

  it('opening a lesson sets in progress and never completes it', () => {
    expect(statusAfterOpen()).toBe('in_progress')
    expect(statusAfterOpen('completed')).toBe('completed')
  })

  it('explicit completion sets the lesson to completed', () => {
    const next = completeLessonStatus({ door: 'in_progress' }, 'door')
    expect(next.door).toBe('completed')
    expect(Object.values(next).filter(status => status === 'completed')).toHaveLength(1)
  })

  it('keeps completed progress when combining local and remote records', () => {
    expect(mergeProgress({ door: 'completed', intro: 'in_progress' }, { door: 'in_progress', input: 'completed' })).toEqual({ door: 'completed', intro: 'in_progress', input: 'completed' })
  })
})

describe('content quality checks', () => {
  it('accepts a lesson that has practical steps and a valid source', () => {
    expect(validateLesson(goodLesson, ['door', 'lighting'])).toMatchObject({ valid: true, errors: [] })
  })

  it('blocks publication when required fields, source or URL are invalid', () => {
    const result = validateLesson({ ...goodLesson, title: '', sources: ['not-a-url'] }, ['door'])
    expect(result.valid).toBe(false)
    expect(result.errors).toContain('Başlık eksik')
    expect(result.errors).toContain('Geçersiz URL')
    expect(result.warnings).toContain('Dersin sonraki dersi bulunamıyor')
  })

  it('detects repeated steps', () => {
    const result = validateLesson({ ...goodLesson, steps: ['Compile et.', 'Compile et.'] }, ['door'])
    expect(result.errors).toContain('Aynı adımın tekrar edilmesi')
  })
})
