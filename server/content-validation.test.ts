import { describe, expect, it } from "vitest";
import {
  parseAuthoringPayload,
  parseContentPayload,
  parsePublicContentPayload,
} from "../shared/content-validation";

const quiz = {
  question: "Branch hangi veri türünü bekler?",
  answers: ["Boolean", "Vector"],
  correct: 0,
  explanation: "Branch Boolean koşulla akışı ayırır.",
};
const project = { title: "İlk sahnem", tag: "Başlangıç", detail: "Küçük bir test sahnesi oluştur." };
const node = {
  name: "Branch", tr: "Koşullu akış", category: "Flow Control",
  description: "Boolean koşula göre akışı yönlendirir.", inputs: ["Exec"], outputs: ["True", "False"],
  example: "Fener açık mı?", mistake: "Boolean bağlamamak.",
};

describe("authoring content validation", () => {
  it("validates quiz, project, and Blueprint node envelopes", () => {
    expect(parseAuthoringPayload("authoring-quiz", { published: true, items: [quiz] })).toMatchObject({ published: true });
    expect(parseAuthoringPayload("authoring-projects", { published: false, items: [project] })).toMatchObject({ published: false });
    expect(parseAuthoringPayload("authoring-nodes", { published: true, items: [node] })).toMatchObject({ published: true });
  });

  it("rejects unknown authoring keys and malformed item fields", () => {
    expect(() => parseContentPayload("authoring-projects", { published: true, items: [{ ...project, unexpected: "nope" }] })).toThrow();
    expect(() => parseContentPayload("authoring-quiz", { published: true, items: [{ ...quiz, correct: 9 }] })).toThrow();
    expect(() => parseContentPayload("authoring-nodes", { published: true, items: [{ ...node, inputs: ["Exec", 42] }] })).toThrow();
  });

  it("exposes only published, valid payloads and safely falls back for invalid records", () => {
    expect(parsePublicContentPayload("authoring-quiz", { published: true, items: [quiz] })).not.toBeNull();
    expect(parsePublicContentPayload("authoring-quiz", { published: false, items: [quiz] })).toBeNull();
    expect(parsePublicContentPayload("authoring-quiz", { published: true, items: [{ ...quiz, correct: 4 }] })).toBeNull();
    expect(parsePublicContentPayload("authoring-quiz", "corrupted")).toBeNull();
  });

  it("keeps the legacy published envelope available for non-authoring content", () => {
    expect(parsePublicContentPayload("academy-overview", { published: true, title: "Unreal Academy" })).toMatchObject({ published: true });
    expect(parsePublicContentPayload("academy-overview", { title: "Unreal Academy" })).toBeNull();
  });

  it("validates lesson overrides and rejects protected lesson fields", () => {
    expect(parseContentPayload("lesson-overrides", {
      published: true,
      lessons: { "blueprint-intro": { title: "Yeni başlık", steps: ["Derle"] } },
    })).toMatchObject({ published: true });
    expect(() => parseContentPayload("lesson-overrides", {
      published: true,
      lessons: { "blueprint-intro": { id: "başka-id" } },
    })).toThrow();
    expect(parsePublicContentPayload("lesson-overrides", {
      published: true,
      lessons: { "blueprint-intro": { accent: "red" } },
    })).toBeNull();
  });
});
