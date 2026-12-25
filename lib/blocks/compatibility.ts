import {
  getVariant,
  type HeaderId,
  headerLayouts,
  listVariants,
} from "./catalog"
import {
  type HeaderContent,
  type HeaderFeature,
  headerFeatures,
  headerSchema,
  maxHeaderFeatures,
  maxHeaderLinks,
} from "./contracts/header"

export type Issue = {
  code:
    | "unknown_variant"
    | "invalid_field"
    | "duplicate_id"
    | "too_many_links"
    | "too_many_actions"
    | "unsupported_version"
  path: string
  limit?: number
  fields?: readonly HeaderFeature[]
}

// Count enabled slots even while a URL or phone number is being edited.
export function actionUsage(content: HeaderContent) {
  const fields = headerFeatures.filter((key) => content[key] !== undefined)
  return {
    fields,
    limit: maxHeaderFeatures,
    full: fields.length >= maxHeaderFeatures,
  }
}

export function checkVariant(variantId: string, content: unknown): Issue[] {
  const variant = getVariant(variantId)
  if (!variant) return [{ code: "unknown_variant", path: "variant" }]
  const result = headerSchema.safeParse(content)
  if (!result.success)
    return result.error.issues.map((issue) => ({
      code: issue.message === "duplicate_id" ? "duplicate_id" : "invalid_field",
      path: issue.path.join("."),
    }))
  const issues: Issue[] = []
  if (result.data.links.length > maxHeaderLinks)
    issues.push({
      code: "too_many_links",
      path: "links",
      limit: maxHeaderLinks,
    })
  const usage = actionUsage(result.data)
  if (usage.fields.length > usage.limit)
    issues.push({
      code: "too_many_actions",
      path: "actions",
      fields: usage.fields,
      limit: usage.limit,
    })
  return issues
}
export function compatibleVariants(
  content: unknown,
  scope: "local" | "public" = "local",
) {
  const available = listVariants(scope)
  return headerLayouts
    .filter((item) => available.some((v) => v.id === item.id))
    .filter((item) => !checkVariant(item.id, content).length)
    .map((item) => item.id)
}
export type HeaderState = {
  variant: HeaderId
  version: number
  content: HeaderContent
}
export function changeVariant(state: HeaderState, next: HeaderId) {
  const issues: Issue[] =
    state.version !== getVariant(state.variant)?.version
      ? [{ code: "unsupported_version", path: "version" }]
      : checkVariant(next, state.content)
  const variant = getVariant(next)
  if (issues.length || !variant)
    return {
      ok: false as const,
      value: state,
      issues,
      alternatives:
        issues[0]?.code === "unsupported_version"
          ? []
          : compatibleVariants(state.content),
    }
  return {
    ok: true as const,
    value: { ...state, variant: variant.id, version: variant.version },
  }
}
