"use client"

import { ChevronDown } from "lucide-react"
import { useLocale } from "next-intl"
import { customToast } from "@/lib/toast"
import { Button } from "@/registry/gooseui/ui/button"
import { ButtonGroup } from "@/registry/gooseui/ui/button-group"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/registry/gooseui/ui/dropdown-menu"

const copy = {
  en: {
    group: "Save actions",
    save: "Save changes",
    more: "More save options",
    draft: "Save as draft",
    copy: "Save a copy",
    saved: "Changes saved",
    draftSaved: "Draft saved",
    copySaved: "Copy saved",
  },
  ru: {
    group: "Сохранение",
    save: "Сохранить изменения",
    more: "Другие варианты сохранения",
    draft: "Сохранить черновик",
    copy: "Сохранить копию",
    saved: "Изменения сохранены",
    draftSaved: "Черновик сохранён",
    copySaved: "Копия сохранена",
  },
}

export function ButtonGroupSplitDemo() {
  const t = useLocale() === "ru" ? copy.ru : copy.en

  return (
    <DropdownMenu>
      <ButtonGroup aria-label={t.group}>
        <Button type="button" onClick={() => customToast.success(t.saved)}>
          {t.save}
        </Button>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            aria-label={t.more}
            className="border-s border-current/20 px-2!"
          >
            <ChevronDown aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
      </ButtonGroup>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={() => customToast.success(t.draftSaved)}>
          {t.draft}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => customToast.success(t.copySaved)}>
          {t.copy}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
