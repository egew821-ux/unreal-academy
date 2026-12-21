import { describe, expect, it } from 'vitest'
import { evaluateMilestones } from './milestones'

describe('derived milestones', () => {
  it('requires every linked lesson and project task before showing complete', () => {
    const progress = evaluateMilestones({
      status: { 'ue-intro': 'completed', 'editor-viewport': 'completed', 'actor-transform': 'completed', 'level-design': 'completed' },
      projects: { 'first-room': [true, false] }, quizBest: 0,
    })

    expect(progress[0].completed).toBe(false)
    expect(progress[0].completedCount).toBe(5)
    expect(progress[0].total).toBe(6)
    const completed = evaluateMilestones({
      status: { 'ue-intro': 'completed', 'editor-viewport': 'completed', 'actor-transform': 'completed', 'level-design': 'completed' },
      projects: { 'first-room': [true, true] }, quizBest: 0,
    })
    expect(completed[0].completed).toBe(true)
  })

  it('uses the best recorded quiz score without creating artificial progress', () => {
    const progress = evaluateMilestones({ status: {}, projects: {}, quizBest: 69 })
    expect(progress[1].requirements.find(item => item.kind === 'quiz')?.completed).toBe(false)
  })
})
