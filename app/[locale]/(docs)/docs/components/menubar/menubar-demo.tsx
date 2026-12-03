"use client"

import { customToast } from "@/lib/toast"
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
} from "@/registry/gooseui/ui/menubar"

export type MenubarDemoTexts = {
  ariaLabel: string
  file: string
  edit: string
  view: string
  newFile: string
  open: string
  save: string
  print: string
  undo: string
  redo: string
  cut: string
  copy: string
  paste: string
  showToolbar: string
  showStatusBar: string
  zoom: string
  zoomSmall: string
  zoomNormal: string
  zoomLarge: string
  chosen: string
}

export function MenubarDemo({ t }: { t: MenubarDemoTexts }) {
  const pick = (label: string) => () =>
    customToast.success(`${t.chosen}: ${label}`)
  return (
    <Menubar aria-label={t.ariaLabel}>
      <MenubarMenu>
        <MenubarTrigger>{t.file}</MenubarTrigger>
        <MenubarContent>
          <MenubarItem onClick={pick(t.newFile)}>
            {t.newFile}
            <MenubarShortcut>⌘N</MenubarShortcut>
          </MenubarItem>
          <MenubarItem onClick={pick(t.open)}>
            {t.open}
            <MenubarShortcut>⌘O</MenubarShortcut>
          </MenubarItem>
          <MenubarItem onClick={pick(t.save)}>
            {t.save}
            <MenubarShortcut>⌘S</MenubarShortcut>
          </MenubarItem>
          <MenubarSeparator />
          <MenubarItem disabled>
            {t.print}
            <MenubarShortcut>⌘P</MenubarShortcut>
          </MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>{t.edit}</MenubarTrigger>
        <MenubarContent>
          <MenubarItem onClick={pick(t.undo)}>
            {t.undo}
            <MenubarShortcut>⌘Z</MenubarShortcut>
          </MenubarItem>
          <MenubarItem onClick={pick(t.redo)}>
            {t.redo}
            <MenubarShortcut>⇧⌘Z</MenubarShortcut>
          </MenubarItem>
          <MenubarSeparator />
          <MenubarItem onClick={pick(t.cut)}>{t.cut}</MenubarItem>
          <MenubarItem onClick={pick(t.copy)}>{t.copy}</MenubarItem>
          <MenubarItem onClick={pick(t.paste)}>{t.paste}</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>{t.view}</MenubarTrigger>
        <MenubarContent>
          <MenubarCheckboxItem checked keepOpen>
            {t.showToolbar}
          </MenubarCheckboxItem>
          <MenubarCheckboxItem keepOpen>{t.showStatusBar}</MenubarCheckboxItem>
          <MenubarSeparator />
          <MenubarLabel>{t.zoom}</MenubarLabel>
          <MenubarRadioGroup>
            <MenubarRadioItem keepOpen>{t.zoomSmall}</MenubarRadioItem>
            <MenubarRadioItem checked keepOpen>
              {t.zoomNormal}
            </MenubarRadioItem>
            <MenubarRadioItem keepOpen>{t.zoomLarge}</MenubarRadioItem>
          </MenubarRadioGroup>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  )
}
