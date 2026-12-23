import { z } from "zod";

const text = (label: string, max = 4000) => z.string().trim().min(1, `${label} boş olamaz`).max(max);
const textList = (label: string, maxItems = 40) => z.array(text(label, 500)).min(1).max(maxItems);

export const quizQuestionSchema = z.object({
  question: text("Soru", 1000),
  answers: textList("Cevap", 8).min(2),
  correct: z.number().int().nonnegative(),
  explanation: text("Açıklama", 2000),
}).strict().superRefine((value, ctx) => {
  if (value.correct >= value.answers.length) ctx.addIssue({ code: "custom", path: ["correct"], message: "Doğru cevap, cevap listesinde olmalı" });
});

export const projectSchema = z.object({
  title: text("Proje başlığı", 200),
  tag: text("Proje etiketi", 80),
  detail: text("Proje açıklaması", 1000),
}).strict();

export const blueprintNodeSchema = z.object({
  name: text("Node adı", 160),
  tr: text("Türkçe node adı", 160),
  category: text("Node kategorisi", 100),
  description: text("Node açıklaması", 2000),
  inputs: textList("Giriş pini", 30),
  outputs: textList("Çıkış pini", 30),
  example: text("Kullanım örneği", 1000),
  mistake: text("Yaygın hata", 1000),
}).strict();

export const authoringSchemas = {
  quiz: quizQuestionSchema,
  projects: projectSchema,
  nodes: blueprintNodeSchema,
} as const;

const lessonOverrideSchema = z.object({
  title: text("Ders başlığı", 200).optional(),
  objective: text("Öğrenme hedefi", 2000).optional(),
  explanation: text("Ders açıklaması", 4000).optional(),
  duration: text("Ders süresi", 80).optional(),
  level: text("Ders seviyesi", 80).optional(),
  steps: z.array(text("Ders adımı", 500)).max(40).optional(),
  tools: z.array(text("Ders aracı", 160)).max(40).optional(),
}).strict();

const lessonOverridesEnvelope = z.object({
  published: z.boolean(),
  lessons: z.record(z.string(), lessonOverrideSchema),
}).strict();

export type AuthoringKind = keyof typeof authoringSchemas;
export type AuthoringPayload = { published: boolean; items: unknown[] };

const authoringEnvelope = <T extends z.ZodTypeAny>(item: T) => z.object({
  published: z.boolean(),
  items: z.array(item).min(1, "En az bir içerik gerekli").max(500),
}).strict();

export function isAuthoringKey(contentKey: string): contentKey is `authoring-${AuthoringKind}` {
  return contentKey === "authoring-quiz" || contentKey === "authoring-projects" || contentKey === "authoring-nodes";
}

export function parseAuthoringPayload(contentKey: string, payload: unknown) {
  if (!isAuthoringKey(contentKey)) return null;
  const kind = contentKey.slice("authoring-".length) as AuthoringKind;
  return authoringEnvelope(authoringSchemas[kind]).parse(payload);
}

/** Validates content before persistence/public exposure. Unknown non-authoring keys retain legacy behavior. */
export function parseContentPayload(contentKey: string, payload: unknown) {
  if (isAuthoringKey(contentKey)) return parseAuthoringPayload(contentKey, payload);
  if (contentKey === "lesson-overrides") return lessonOverridesEnvelope.parse(payload);
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) throw new z.ZodError([{ code: "custom", path: [], message: "İçerik nesne olmalı" }]);
  const record = payload as Record<string, unknown>;
  if (typeof record.published !== "boolean") throw new z.ZodError([{ code: "custom", path: ["published"], message: "published alanı boolean olmalı" }]);
  return payload;
}

export function parsePublicContentPayload(contentKey: string, payload: unknown) {
  try {
    const parsed = parseContentPayload(contentKey, payload) as { published: boolean };
    return parsed.published === true ? parsed : null;
  } catch {
    return null;
  }
}
