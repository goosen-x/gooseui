import {
  answersSchema,
  type CompositionDocument,
  compositionSchema,
  contextSchema,
  type Issue,
  issues,
} from "../contracts/composition"
import { fillGap, nextQuestion } from "./questions"
import { rank } from "./rank"

export type {
  Answer,
  CompositionContext,
  CompositionDocument,
  CompositionItem,
  Issue,
  Layout,
} from "../contracts/composition"
export type { Question } from "./questions"
export type { Candidate } from "./rank"

function failure(issues: Issue[]) {
  return { ok: false as const, issues }
}
function describe(document: CompositionDocument, context: unknown) {
  const parsed = contextSchema.safeParse(context)
  if (!parsed.success) return failure(issues(parsed.error, "context"))
  return {
    ok: true as const,
    document,
    question: nextQuestion(document),
    ...rank(document, parsed.data),
  }
}

export function analyzeComposition(input: unknown, context: unknown = {}) {
  const parsed = compositionSchema.safeParse(input)
  if (!parsed.success) return failure(issues(parsed.error))
  return describe(parsed.data, context)
}

export function answerComposition(
  input: unknown,
  answers: unknown,
  context: unknown = {},
) {
  const parsed = compositionSchema.safeParse(input)
  if (!parsed.success) return failure(issues(parsed.error))
  const batch = answersSchema.safeParse(answers)
  if (!batch.success) return failure(issues(batch.error, "answers"))
  for (const [index, answer] of batch.data.entries()) {
    const issue = fillGap(parsed.data, answer)
    if (issue)
      return failure([
        { ...issue, path: "answers." + index + "." + issue.path },
      ])
  }
  return analyzeComposition(parsed.data, context)
}
