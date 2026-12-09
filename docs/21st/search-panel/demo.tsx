"use client"

import {
  BookOpen,
  Clock,
  FileText,
  Moon,
  Palette,
  Plus,
  Settings,
  Users,
} from "lucide-react"
import * as React from "react"
import { type SearchGroup, SearchPanel } from "@/components/ui/search-panel"

const pages: SearchGroup = {
  id: "pages",
  label: "Pages",
  items: [
    {
      id: "docs",
      title: "Documentation",
      description: "Guides and API reference",
      icon: <BookOpen />,
      keywords: ["guide", "api"],
    },
    {
      id: "changelog",
      title: "Changelog",
      description: "What shipped this week",
      icon: <FileText />,
    },
    {
      id: "team",
      title: "Team members",
      description: "Invite and manage people",
      icon: <Users />,
      keywords: ["people", "invite"],
    },
    {
      id: "settings",
      title: "Settings",
      description: "Account and workspace preferences",
      icon: <Settings />,
      hint: "⌘,",
    },
  ],
}

const actions: SearchGroup = {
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
      id: "theme",
      title: "Toggle dark mode",
      description: "Switch between light and dark",
      icon: <Moon />,
      keywords: ["theme", "appearance"],
    },
    {
      id: "colors",
      title: "Customize colors",
      description: "Pick an accent for your workspace",
      icon: <Palette />,
      keywords: ["theme", "accent"],
    },
  ],
}

const recent: SearchGroup = {
  id: "recent",
  label: "Recent searches",
  items: [
    { id: "r1", title: "invite team", icon: <Clock /> },
    { id: "r2", title: "api keys", icon: <Clock /> },
  ],
}

const everything: SearchGroup[] = [pages, actions]

/** Pretends to call a server: waits, then filters the same data */
async function searchRemote(query: string): Promise<SearchGroup[]> {
  await new Promise((resolve) => setTimeout(resolve, 700))
  const q = query.trim().toLowerCase()
  return everything
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        [item.title, item.description, ...(item.keywords ?? [])]
          .join(" ")
          .toLowerCase()
          .includes(q),
      ),
    }))
    .filter((group) => group.items.length > 0)
}

export default function SearchPanelDemo() {
  const [picked, setPicked] = React.useState<string>()

  return (
    <div className="flex w-full flex-col items-center gap-3 p-6">
      <SearchPanel
        groups={[recent, ...everything]}
        onSearch={searchRemote}
        onSelect={(item) => setPicked(item.title)}
        placeholder="Search pages and actions..."
      />
      <p className="h-5 text-sm text-muted-foreground">
        {picked ? `Selected: ${picked}` : "Pick a result with Enter or a click"}
      </p>
    </div>
  )
}
