import {
  Bot,
  Folder,
  History,
  Map as MapIcon,
  PieChart,
  Settings,
  SquareTerminal,
} from "lucide-react"
import {
  Sidebar,
  SidebarBadge,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarProvider,
  SidebarTrigger,
} from "@/registry/gooseui/ui/sidebar"

export type SidebarDemoTexts = {
  brand: string
  platform: string
  projects: string
  playground: string
  history: string
  settings: string
  general: string
  team: string
  design: string
  sales: string
  travel: string
  user: string
  pageTitle: string
  pageText: string
  collapse: string
  open: string
}

/** Framed demo. `id` must be unique on the page; `narrow` forces the off-canvas layout */
export function SidebarDemo({
  t,
  id,
  collapsible = "offcanvas",
  narrow = false,
}: {
  t: SidebarDemoTexts
  id: string
  collapsible?: "offcanvas" | "icon" | "none"
  narrow?: boolean
}) {
  return (
    <div
      className={`h-[380px] overflow-hidden rounded-lg border bg-background ${narrow ? "w-[340px] max-w-full" : "w-full"}`}
    >
      <SidebarProvider id={id} className="h-full">
        <Sidebar collapsible={collapsible}>
          <SidebarHeader>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  className="h-10 font-semibold"
                  icon={<SquareTerminal />}
                >
                  {t.brand}
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>{t.platform}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton href="#" isActive icon={<Bot />}>
                      {t.playground}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton href="#" icon={<History />}>
                      {t.history}
                    </SidebarMenuButton>
                    <SidebarBadge>12</SidebarBadge>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton href="#" icon={<Settings />}>
                      {t.settings}
                    </SidebarMenuButton>
                    <SidebarMenuSub>
                      <SidebarMenuItem>
                        <SidebarMenuButton href="#">
                          {t.general}
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                      <SidebarMenuItem>
                        <SidebarMenuButton href="#">{t.team}</SidebarMenuButton>
                      </SidebarMenuItem>
                    </SidebarMenuSub>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
            <SidebarGroup>
              <SidebarGroupLabel>{t.projects}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton href="#" icon={<Folder />}>
                      {t.design}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton href="#" icon={<PieChart />}>
                      {t.sales}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton href="#" icon={<MapIcon />}>
                      {t.travel}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton icon={<Bot />}>{t.user}</SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset>
          <header className="flex h-12 shrink-0 items-center gap-2 border-b px-3">
            <SidebarTrigger
              sidebarId={id}
              labels={{ collapse: t.collapse, open: t.open }}
            />
            <span className="text-sm font-medium">{t.pageTitle}</span>
          </header>
          <div className="p-4 text-sm text-muted-foreground">{t.pageText}</div>
        </SidebarInset>
      </SidebarProvider>
    </div>
  )
}
