import type { Issue } from "./schema"

/** Shown next to the name of the field. `{limit}` is the number from the issue */
export const ISSUE_TEXTS: Record<string, string> = {
  required: "Fill in this field",
  invalid_text: "Text is expected here",
  invalid_number: "Enter a number",
  not_integer: "Enter a whole number",
  invalid_choice: "Choose one of the options",
  invalid_date: "Enter an existing date",
  invalid_url: "Enter a full link that starts with http:// or https://",
  invalid_group: "This block cannot be read",
  invalid_list: "This list cannot be read",
  invalid_field: "This value does not fit",
  too_long: "No more than {limit} characters",
  too_small: "No less than {limit}",
  too_big: "No more than {limit}",
  too_many_rows: "No more than {limit} rows",
  wrong_order: "This value cannot be lower than the one before it",
  unknown_field: "There is no such field",
  read_only: "This field cannot be edited",
  forbidden: "You cannot change this",
  newer_version: "The record was saved by a newer version of the site",
}

export function issueText(
  issue: Issue,
  texts: Record<string, string> = ISSUE_TEXTS,
) {
  return (texts[issue.code] ?? texts.invalid_field ?? issue.code).replace(
    "{limit}",
    String(issue.limit ?? ""),
  )
}
