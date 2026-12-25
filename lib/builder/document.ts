import { z } from "zod"
import { address, text } from "../blocks/contracts/link"

const key = z.string().regex(/^[a-zA-Z][a-zA-Z0-9_-]{0,79}$/)
const section = z.strictObject({
  id: key,
  variant: key,
  version: z.int().min(1),
  contentId: key,
  /** Background. Sections without it stand on the page color */
  tone: z.literal("muted").optional(),
})

export const siteThemes = [
  "default",
  "forest",
  "ocean",
  "cherry",
  "graphite",
  "cobalt",
  "orange",
] as const
export const siteSchema = z.strictObject({
  schemaVersion: z.literal(1),
  locale: z.enum(["ru", "en"]),
  theme: z.enum(siteThemes),
  pages: z
    .array(
      z.strictObject({
        path: address,
        title: text.optional(),
        /** For search engines and link previews */
        description: text.optional(),
        sections: z.array(section).min(1).max(40),
      }),
    )
    .length(1),
  content: z.record(key, z.unknown()),
})

export type SiteDocument = z.infer<typeof siteSchema>
export type SiteSection = SiteDocument["pages"][number]["sections"][number]
export type SiteIssue = {
  code: string
  path: string
  limit?: number
  fields?: readonly string[]
}

export class ProjectError extends Error {
  constructor(readonly issues: SiteIssue[]) {
    super(issues.map((i) => i.code + " " + i.path).join(", "))
    this.name = "ProjectError"
  }
}
export function serializeProject(document: SiteDocument) {
  return JSON.stringify(document, null, 2) + "\n"
}
