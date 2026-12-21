export type Lesson = {
  id: string
  title: string
  module: string
  level: 'Başlangıç' | 'Orta' | 'İleri'
  minutes: number
  objective: string
  explanation: string
  steps: string[]
  tools: string[]
  prerequisites: string[]
  deliverable: string
  criteria: string[]
  mistakes: string[]
  artifact?: string
  testSteps?: string[]
  next?: string
  tag: string
  published: boolean
  version: number
}

export type Resource = {
  id: string
  kind: 'quiz' | 'project' | 'node' | 'trouble'
  title: string
  description: string
  published: boolean
  answers?: string[]
  correct?: number
  tasks?: string[]
  inputs?: string
  outputs?: string
  solution?: string
  category?: string
  url?: string
}

export type PublishedContent = {
  id: string
  kind: string
  slug: string
  version: number
  payload: Record<string, unknown>
}

export type AdminContent = PublishedContent & {
  status: string
  publishedPayload: Record<string, unknown> | null
  publishedVersion: number | null
  updatedAt: Date | string
}

const stringValue = (value: unknown, fallback = '') => typeof value === 'string' ? value : fallback
const stringList = (value: unknown) => Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string' && Boolean(item.trim())) : []

export function lessonFromContent(item: PublishedContent): Lesson | null {
  if (item.kind !== 'lesson' || !stringValue(item.payload.title).trim()) return null
  const level = item.payload.level
  return {
    id: item.id,
    title: stringValue(item.payload.title),
    module: stringValue(item.payload.module, stringValue(item.payload.moduleId, 'UE5 eğitimi')),
    level: level === 'Orta' || level === 'İleri' ? level : 'Başlangıç',
    minutes: typeof item.payload.durationMinutes === 'number' ? item.payload.durationMinutes : 20,
    objective: stringValue(item.payload.objective),
    explanation: stringValue(item.payload.explanation),
    steps: stringList(item.payload.steps),
    tools: stringList(item.payload.tools),
    prerequisites: stringList(item.payload.prerequisites),
    deliverable: stringValue(item.payload.deliverable),
    criteria: stringList(item.payload.criteria),
    mistakes: stringList(item.payload.commonMistakes),
    artifact: stringValue(item.payload.artifact),
    testSteps: stringList(item.payload.testSteps),
    next: stringValue(item.payload.nextLessonId) || undefined,
    tag: stringValue(item.payload.tag, 'Blueprint'),
    published: true,
    version: item.version,
  }
}

export function resourceFromContent(item: PublishedContent): Resource | null {
  const kind = item.kind === 'blueprint_node' ? 'node' : item.kind === 'troubleshooting' ? 'trouble' : item.kind
  if (kind !== 'quiz' && kind !== 'project' && kind !== 'node' && kind !== 'trouble') return null
  const description = stringValue(item.payload.description, stringValue(item.payload.question, stringValue(item.payload.symptom)))
  const rawInputs = item.payload.inputs
  const rawOutputs = item.payload.outputs
  const steps = stringList(item.payload.steps)
  return {
    id: item.id,
    kind,
    title: stringValue(item.payload.title, stringValue(item.payload.question, item.slug)),
    description,
    published: true,
    answers: stringList(item.payload.answers),
    correct: typeof item.payload.correctAnswer === 'number' ? item.payload.correctAnswer : typeof item.payload.correct === 'number' ? item.payload.correct : undefined,
    tasks: stringList(item.payload.tasks),
    inputs: Array.isArray(rawInputs) ? stringList(rawInputs).join(', ') : stringValue(rawInputs),
    outputs: Array.isArray(rawOutputs) ? stringList(rawOutputs).join(', ') : stringValue(rawOutputs),
    solution: steps.length ? steps.join('\n') : stringValue(item.payload.solution, stringValue(item.payload.explanation)),
    category: stringValue(item.payload.category),
    url: stringValue(item.payload.url, stringValue(item.payload.sourceUrl)),
  }
}
