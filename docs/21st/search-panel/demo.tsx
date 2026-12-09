"use client"

import * as React from "react"
import {
  BookOpen,
  CreditCard,
  FileText,
  KeyRound,
  Moon,
  Plus,
  Settings,
  UserPlus,
} from "lucide-react"
import { type SearchGroup, SearchPanel } from "./search-panel"

const groups: SearchGroup[] = [
  {
    id: "recent",
    label: "Recent searches",
    items: [
      { id: "r-invite", title: "invite team", query: "invite" },
      { id: "r-api", title: "api keys", query: "api" },
    ],
  },
  {
    id: "pages",
    label: "Pages",
    items: [
      {
        id: "docs",
        title: "Documentation",
        description: "Guides, recipes and the API reference",
        icon: <BookOpen />,
        keywords: ["guide", "api", "reference"],
        badge: "Docs",
      },
      {
        id: "changelog",
        title: "Changelog",
        description: "What shipped this week",
        icon: <FileText />,
        badge: "Docs",
      },
      {
        id: "billing",
        title: "Billing and invoices",
        description: "Plan, payment method and receipts",
        icon: <CreditCard />,
        keywords: ["payment", "plan", "invoice"],
        badge: "Account",
      },
      {
        id: "api-keys",
        title: "API keys",
        description: "Create and revoke tokens for your apps",
        icon: <KeyRound />,
        keywords: ["token", "secret"],
        badge: "Settings",
      },
    ],
  },
  {
    id: "actions",
    label: "Actions",
    items: [
      {
        id: "new-project",
        title: "Create project",
        description: "Start from a blank workspace",
        icon: <Plus />,
        hint: "⌘N",
      },
      {
        id: "invite",
        title: "Invite teammates",
        description: "Send an invite link by email",
        icon: <UserPlus />,
        keywords: ["people", "team", "member"],
      },
      {
        id: "theme",
        title: "Toggle dark mode",
        description: "Switch between light and dark",
        icon: <Moon />,
        keywords: ["theme", "appearance"],
        hint: "⇧D",
      },
      {
        id: "settings",
        title: "Open settings",
        description: "Workspace and profile preferences",
        icon: <Settings />,
        hint: "⌘,",
      },
    ],
  },
]

const scopes = [
  { id: "all", label: "All" },
  { id: "pages", label: "Pages" },
  { id: "actions", label: "Actions" },
]

export default function SearchPanelDemo() {
  const [picked, setPicked] = React.useState<string>()

  return (
    <div className="flex min-h-[480px] w-full flex-col items-center justify-center gap-3 bg-background p-4 sm:p-8">
      <SearchPanel
        groups={groups}
        scopes={scopes}
        onSelect={(item) => setPicked(item.title)}
        placeholder="Search pages and actions..."
        className="max-w-2xl"
      />
      <p className="h-5 text-sm text-muted-foreground" aria-live="polite">
        {picked ? (
          <>
            Opened <span className="font-medium text-foreground">{picked}</span>
          </>
        ) : (
          "Type, use the arrows and press Enter"
        )}
      </p>
    </div>
  )
}
