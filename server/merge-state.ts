import type { StoredProgress } from './db/schema'

export function mergeProgress(remote: StoredProgress | null, local: StoredProgress): StoredProgress {
  if (!remote) return local
  const status = { ...remote.status }
  for (const [id, next] of Object.entries(local.status)) {
    const previous = status[id]
    if (next === 'completed' || previous === 'completed') status[id] = 'completed'
    else if (next === 'needs_review' || previous === 'needs_review') status[id] = 'needs_review'
    else if (next === 'in_progress' || previous === 'in_progress') status[id] = 'in_progress'
    else status[id] = 'not_started'
  }

  const mergeFlags = (a: Record<string, boolean[]>, b: Record<string, boolean[]>) => {
    const result: Record<string, boolean[]> = {}
    for (const id of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const left = a[id] ?? []
      const right = b[id] ?? []
      result[id] = Array.from({ length: Math.max(left.length, right.length) }, (_, i) => Boolean(left[i] || right[i]))
    }
    return result
  }

  const noteUpdatedAt = { ...(remote.noteUpdatedAt ?? {}) }
  const notes = { ...remote.notes }
  for (const [id, value] of Object.entries(local.notes)) {
    const localTime = Date.parse(local.noteUpdatedAt?.[id] ?? '') || 0
    const remoteTime = Date.parse(remote.noteUpdatedAt?.[id] ?? '') || 0
    if (!(id in notes) || localTime >= remoteTime) {
      notes[id] = value
      if (local.noteUpdatedAt?.[id]) noteUpdatedAt[id] = local.noteUpdatedAt[id]
    }
  }

  const evidence = structuredClone(remote.evidence ?? {})
  for (const [projectId, tasks] of Object.entries(local.evidence ?? {})) {
    evidence[projectId] ??= {}
    for (const [taskId, item] of Object.entries(tasks)) {
      const previous = evidence[projectId][taskId]
      if (!previous || (Date.parse(item.completedAt) || 0) >= (Date.parse(previous.completedAt) || 0)) evidence[projectId][taskId] = item
    }
  }
  const activities = [...(remote.activities ?? []), ...(local.activities ?? [])]
    .filter((item, index, all) => all.findIndex(candidate => candidate.id === item.id) === index)
    .sort((a, b) => Date.parse(b.time) - Date.parse(a.time))
    .slice(0, 100)

  return {
    status,
    projects: mergeFlags(remote.projects ?? {}, local.projects ?? {}),
    checkpoints: mergeFlags(remote.checkpoints ?? {}, local.checkpoints ?? {}),
    evidence,
    notes,
    noteUpdatedAt,
    activities,
    quizBest: Math.max(remote.quizBest ?? 0, local.quizBest ?? 0),
    focusSeconds: Math.max(remote.focusSeconds ?? 0, local.focusSeconds ?? 0),
    workDays: Object.fromEntries([...new Set([...Object.keys(remote.workDays ?? {}), ...Object.keys(local.workDays ?? {})])].map(key => [key, Math.max(remote.workDays?.[key] ?? 0, local.workDays?.[key] ?? 0)])),
    onboarding: local.onboarding && (!remote.onboarding || Date.parse(local.onboarding.createdAt) >= Date.parse(remote.onboarding.createdAt)) ? local.onboarding : remote.onboarding ?? null,
    onboardingDismissed: Boolean(remote.onboardingDismissed || local.onboardingDismissed),
  }
}

export function emptyProgress(): StoredProgress {
  return { status: {}, projects: {}, checkpoints: {}, evidence: {}, notes: {}, noteUpdatedAt: {}, activities: [], quizBest: 0, focusSeconds: 0, workDays: {}, onboarding: null, onboardingDismissed: false }
}
