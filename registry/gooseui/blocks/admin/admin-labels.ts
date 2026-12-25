import { ISSUE_TEXTS } from "@/registry/gooseui/lib/admin-core"
import type { FilterBuilderLabels } from "@/registry/gooseui/ui/filter-builder"

/** Every text of the admin blocks. Plain strings, so a server component can pass them */
export const adminLabels = {
  issues: ISSUE_TEXTS,
  yes: "Yes",
  no: "No",
  unknown: "Not set",
  open: "Open link",
  close: "Close",
  cancel: "Cancel",

  save: "Save",
  saving: "Saving…",
  publish: "Publish",
  create: "Create",
  createDraft: "Save draft",
  saved: "Saved",
  nothingChanged: "Nothing to save",
  unsaved: "Unsaved changes",
  notSaved: "Not saved",
  notSavedText: "Check the marked fields:",
  failed: "Could not reach the server. Your changes are still here, try again",
  locked: "You cannot change this",
  clear: "Clear",
  sidebar: "Properties",
  pickDate: "Pick a date",
  partialDate: "YYYY-MM-DD, a year alone also works",
  calendar: "Choose date",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  suggestionsEmpty: "Nothing similar yet",

  addRow: "Add",
  noRows: "Nothing here yet",
  row: "Row {index}",
  moveUp: "Move up: {row}",
  moveDown: "Move down: {row}",
  removeRow: "Remove: {row}",
  rowMoved: "Row moved to position {index}",
  rowAdded: "Row {index} added",
  rowRemoved: "Row {index} removed",
  rowInvalid: "has errors",

  leaveTitle: "Leave without saving?",
  leaveText: "The changes on this page will be lost.",
  leave: "Leave",
  stay: "Stay",

  conflictTitle: "Someone else saved this record first",
  conflictText:
    "Nothing is overwritten yet. Choose what to do with your changes.",
  conflictChanges: "Saved by others",
  conflictClashes: "You both changed these fields",
  conflictNoClashes:
    "You changed different fields, so both changes fit together.",
  conflictTheirs: "Their version",
  conflictMine: "Your version",
  conflictTake: "Drop mine, take the new version",
  conflictKeep: "Save mine on top",
  conflictBack: "Back to editing",

  search: "Search",
  searchPlaceholder: "Search…",
  columns: "Columns",
  columnsReset: "Reset",
  filters: "Filters",
  filtersApply: "Apply",
  filtersReset: "Reset",
  /** Texts of the filter builder, its own English ones by default */
  filterBuilder: undefined as Partial<FilterBuilderLabels> | undefined,
  filterProblem:
    "The filter in the address could not be read, so it is not applied",
  all: "All",
  empty: "Nothing here yet",
  noMatch: "Nothing fits these filters",
  resetList: "Show everything",
  perPage: "Per page",
  range: "{from}–{to} of {total}",
  pages: "Pages",
  page: "Page {page}",
  previous: "Previous",
  next: "Next",
  selectAll: "Select all rows on this page",
  selectRow: "Select row",
  selected: "Selected: {count}",
  selectEverything: "Select all {count}",
  clearSelection: "Clear selection",
  sortBy: "Sort: {column}",
  scrollLeft: "Scroll left",
  scrollRight: "Scroll right",

  bulkEdit: "Edit",
  bulkTitle: "Edit {count}",
  bulkText:
    "The new values are written to every selected record, or to none if one of them does not accept the change.",
  bulkAdd: "Add a field",
  bulkClear: "An empty field clears the value",
  bulkRemove: "Do not change",
  bulkApply: "Save for {count}",
  bulkSaved: "Changed: {count}",

  version: "Version",
  current: "current",
  when: "When",
  who: "Who",
  what: "What changed",
  noContent: "Without content",
  noContentText:
    "The content of this version was not stored, so it cannot be compared or restored.",
  compare: "Compare",
  compareWith: "Compare with",
  versionName: "Version {revision}",
  same: "These versions have the same content",
  restore: "Restore this version",
  restoreTitle: "Restore version {revision}?",
  restoreText:
    "Its content becomes a new version. The current one stays in the list.",
  restored: "Version {revision} restored",
  diffField: "Field",
  added: "added",
  removed: "removed",
  changed: "changed",
}

export type AdminLabels = typeof adminLabels

/** Puts values into a text: fill("Page {page}", { page: 2 }) */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  )
