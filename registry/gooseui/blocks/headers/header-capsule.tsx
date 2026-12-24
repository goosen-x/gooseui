import { Settings } from "lucide-react"
import * as React from "react"
import { cn } from "@/lib/utils"
import {
  HeaderCapsuleMenuDismiss,
  HeaderCapsuleTheme,
} from "@/registry/gooseui/blocks/headers/header-capsule.client"
import { BurgerButton } from "@/registry/gooseui/ui/burger-button"
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverTrigger,
} from "@/registry/gooseui/ui/popover"
import { Switch } from "@/registry/gooseui/ui/switch"

/* -------------------------------------------------------------------------- */
/* Types and default data. Replace the data through props in your app.        */
/* -------------------------------------------------------------------------- */

export interface HeaderCapsuleLink {
  label: string
  href: string
}

export interface HeaderCapsuleOption {
  /** Form field name of the switch. */
  name: string
  label: string
  defaultChecked?: boolean
}

export interface HeaderCapsuleLinkProps {
  href: string
  className?: string
  children: React.ReactNode
  "aria-current"?: "page"
  title?: string
}

export interface HeaderCapsuleLabels {
  home: string
  navigation: string
  signIn: string
  settings: string
  theme: string
  light: string
  dark: string
  system: string
  menu: string
}

export interface HeaderCapsuleProps {
  /** Wordmark. Wraps word by word on narrow screens. */
  brand?: string
  /** Legends of the keycap logo: a small one top left, a large one bottom right. */
  logoKeys?: [string, string]
  /** Replaces the keycap logo. */
  logo?: React.ReactNode
  /** Section links. They collapse into the burger below 1280px. */
  links?: HeaderCapsuleLink[]
  /** Href of the current section: that link gets the accent dot and `aria-current`. */
  activeHref?: string
  /** Signed-in user: an initial replaces the "Sign in" button. */
  user?: { name: string; href?: string }
  signInHref?: string
  homeHref?: string
  /** Switches in the settings popover. Plain checkboxes, read them with a form or on the client. */
  options?: HeaderCapsuleOption[]
  labels?: Partial<HeaderCapsuleLabels>
  /** Accent of the sign-in button, the active link and the keycap legends. Default: `var(--primary)`. */
  accentColor?: string
  /** Text colour on the accent. Default: `var(--primary-foreground)`. */
  accentForeground?: string
  className?: string
  /** Render links with your router's link component. */
  renderLink?: (props: HeaderCapsuleLinkProps) => React.ReactNode
}

const DEFAULT_LABELS: HeaderCapsuleLabels = {
  home: "Home",
  navigation: "Sections",
  signIn: "Sign in",
  settings: "Settings",
  theme: "Theme",
  light: "Light",
  dark: "Dark",
  system: "Auto",
  menu: "Menu",
}

const DEFAULT_LINKS: HeaderCapsuleLink[] = [
  { label: "Lessons", href: "#lessons" },
  { label: "Dictionaries", href: "#dictionaries" },
  { label: "Phrases", href: "#phrases" },
  { label: "Mistakes", href: "#mistakes" },
  { label: "Games", href: "#games" },
  { label: "Theory", href: "#theory" },
  { label: "Blog", href: "#blog" },
  { label: "Stats", href: "#stats" },
  { label: "Settings", href: "#settings" },
]

const DEFAULT_OPTIONS: HeaderCapsuleOption[] = [
  { name: "keySounds", label: "Key sounds", defaultChecked: true },
  { name: "showKeyboard", label: "Show keyboard", defaultChecked: true },
]

const defaultRenderLink = ({ children, ...props }: HeaderCapsuleLinkProps) => (
  <a {...props}>{children}</a>
)

// Keycap: a body with inner shading and a face shifted up and left, as on a
// real keyboard. Colours come from tokens; shadows are plain black alpha like
// Tailwind's shadow utilities. On hover the key sinks a little.
const STYLES = `
[data-slot=header-capsule]{--ghc-accent-text:var(--header-accent)}
.dark [data-slot=header-capsule]{--ghc-accent-text:color-mix(in oklab,var(--header-accent) 62%,var(--background))}
.ghc-key{position:relative;display:block;flex:none;width:2.4rem;height:2.4rem;border-radius:.55rem;
  background:linear-gradient(180deg,var(--muted),color-mix(in oklab,var(--muted) 78%,var(--muted-foreground)));
  box-shadow:inset -.4rem 0 .4rem rgb(0 0 0/.15),inset 0 -.4rem .4rem rgb(0 0 0/.25),0 0 0 .1rem rgb(0 0 0/.6),.25rem .5rem .75rem rgb(0 0 0/.3);
  transition:transform .12s ease-in-out,box-shadow .12s ease-in}
.ghc-cap{position:absolute;inset:.12rem .4rem .45rem .16rem;border-radius:.45rem;
  background:linear-gradient(90deg,var(--background),var(--muted));
  border-top:.0625rem solid rgb(0 0 0/.35);box-shadow:.35rem .2rem .35rem rgb(0 0 0/.15);
  transition:inset .12s ease-in-out}
:is(a,button):is(:hover,:active)>.ghc-key,button.ghc-key:is(:hover,:active){transform:translateY(.1rem);
  box-shadow:inset -.2rem 0 .2rem rgb(0 0 0/.1),inset 0 -.2rem .2rem rgb(0 0 0/.15),0 0 0 .1rem rgb(0 0 0/.45),.15rem .3rem .5rem rgb(0 0 0/.25)}
button.ghc-key:active{transform:translateY(.18rem)}
:is(a,button):is(:hover,:active)>.ghc-key .ghc-cap,button.ghc-key:is(:hover,:active) .ghc-cap{inset:.2rem .36rem .36rem .2rem}
[data-slot=popover-content][data-header-capsule-menu]{width:anchor-size(width);max-width:none}
@media (min-width:48rem){[data-slot=popover-content][data-header-capsule-menu]{--popover-offset:.375rem!important}}
@media (prefers-reduced-motion:reduce){.ghc-key,.ghc-cap{transition:none}}
`

const focusRing =
  "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Inverted capsule header for apps with many sections: dark in the light
 * theme and light in the dark one. A keycap logo, section links centred, an
 * accent "Sign in" button and a keycap that opens a settings popover.
 *
 * Server component. The settings popover and the mobile menu use the native
 * Popover API (Escape and outside clicks close them); client islands only wire
 * the theme control and close the menu after a link click.
 */
export function HeaderCapsule({
  brand = "Key Garden",
  logoKeys = ["K", "G"],
  logo,
  links = DEFAULT_LINKS,
  activeHref = "#lessons",
  user,
  signInHref = "#sign-in",
  homeHref = "/",
  options = DEFAULT_OPTIONS,
  labels: labelsProp,
  accentColor,
  accentForeground,
  className,
  renderLink = defaultRenderLink,
}: HeaderCapsuleProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const menuId = `header-capsule-menu-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`

  const style = {
    "--header-accent": accentColor ?? "var(--primary)",
    "--header-accent-foreground":
      accentForeground ?? "var(--primary-foreground)",
  } as React.CSSProperties

  const mark = logo ?? (
    <span aria-hidden="true" className="ghc-key">
      <span className="ghc-cap">
        <span className="absolute top-[0.12rem] left-1 text-[0.6rem] leading-none font-semibold text-muted-foreground">
          {logoKeys[0]}
        </span>
        <span className="absolute right-[0.2rem] bottom-[0.08rem] text-base leading-none text-(--header-accent)">
          {logoKeys[1]}
        </span>
      </span>
    </span>
  )

  const linkClass = (active: boolean, mobile?: boolean) =>
    cn(
      "relative cursor-pointer rounded-lg font-medium whitespace-nowrap transition-colors motion-reduce:transition-none",
      mobile ? "block px-3 py-2.5 text-base" : "px-3 py-1.5 text-[0.95rem]",
      active
        ? "text-(--ghc-accent-text)"
        : "text-background/65 hover:text-background",
      active &&
        !mobile &&
        "after:absolute after:-bottom-0.5 after:left-1/2 after:size-1.5 after:-translate-x-1/2 after:rounded-full after:bg-current",
      active && mobile && "bg-background/10",
      focusRing,
    )

  const linkItems = (mobile?: boolean) =>
    links.map((link) => {
      const active = link.href === activeHref
      return (
        <li key={link.href + link.label}>
          {renderLink({
            href: link.href,
            "aria-current": active ? "page" : undefined,
            className: linkClass(active, mobile),
            children: link.label,
          })}
        </li>
      )
    })

  const account = user
    ? renderLink({
        href: user.href ?? signInHref,
        title: user.name,
        className: cn(
          "grid size-9 shrink-0 cursor-pointer place-items-center rounded-full bg-(--header-accent) font-bold text-(--header-accent-foreground)",
          focusRing,
        ),
        children: (
          <>
            <span aria-hidden="true">{user.name.charAt(0).toUpperCase()}</span>
            <span className="sr-only">{user.name}</span>
          </>
        ),
      })
    : renderLink({
        href: signInHref,
        className: cn(
          "inline-flex h-9 shrink-0 cursor-pointer items-center rounded-[0.6rem] bg-(--header-accent) px-3.5 text-sm font-semibold whitespace-nowrap text-(--header-accent-foreground) transition-[filter] hover:brightness-90 motion-reduce:transition-none",
          focusRing,
        ),
        children: labels.signIn,
      })

  const settings = (
    <Popover>
      <PopoverTrigger
        aria-label={labels.settings}
        className={cn(
          "ghc-key rounded-[0.55rem] text-(--header-accent) focus-visible:ring-offset-2 focus-visible:ring-offset-foreground",
          focusRing,
        )}
      >
        <span className="ghc-cap grid place-items-center">
          <Settings aria-hidden="true" className="size-[1.15rem]" />
        </span>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={10}
        aria-label={labels.settings}
        className="w-64 space-y-4 rounded-xl p-4"
      >
        <p className="text-sm font-semibold">{labels.settings}</p>
        <HeaderCapsuleTheme
          labels={{
            theme: labels.theme,
            light: labels.light,
            dark: labels.dark,
            system: labels.system,
          }}
        />
        {options.length > 0 && (
          <div className="space-y-3 border-t pt-3">
            {options.map((option) => (
              <label
                key={option.name}
                className="flex cursor-pointer items-center justify-between gap-3 text-sm"
              >
                {option.label}
                <Switch
                  size="sm"
                  name={option.name}
                  defaultChecked={option.defaultChecked}
                />
              </label>
            ))}
          </div>
        )}
      </PopoverContent>
    </Popover>
  )

  return (
    <header
      data-slot="header-capsule"
      className={cn(
        "pointer-events-none sticky top-0 z-50 w-full md:px-2.5 md:pt-2.5",
        className,
      )}
      style={style}
    >
      <style href="gooseui-header-capsule" precedence="default">
        {STYLES}
      </style>
      <Popover id={menuId}>
        <PopoverAnchor asChild>
          <div className="pointer-events-auto relative flex min-h-16 items-center gap-3 bg-foreground px-4 py-2 text-background md:rounded-t-[1.75rem] md:rounded-b-[1.125rem] md:shadow-[0_0.5rem_1rem_rgb(0_0_0/0.25)] xl:grid xl:grid-cols-[1fr_auto_1fr]">
            {renderLink({
              href: homeHref,
              className: cn(
                "flex min-w-0 cursor-pointer items-center gap-2.5 justify-self-start rounded-lg text-[1.1rem] leading-tight font-bold",
                focusRing,
              ),
              children: (
                <>
                  {mark}
                  <span className="max-sm:w-min">{brand}</span>
                  <span className="sr-only">{labels.home}</span>
                </>
              ),
            })}

            <nav aria-label={labels.navigation} className="hidden xl:block">
              <ul className="flex items-center gap-1">{linkItems()}</ul>
            </nav>

            <div className="ml-auto flex items-center gap-3 justify-self-end">
              {account}
              {settings}
              <BurgerButton
                popoverTarget={menuId}
                appearance="ghost"
                size="md"
                labels={{ menu: labels.menu }}
                className="-mr-1.5 text-background hover:bg-background/10 xl:hidden"
              />
            </div>
          </div>
        </PopoverAnchor>
        <PopoverContent
          side="bottom"
          align="start"
          sideOffset={0}
          focusOnOpen={false}
          aria-label={labels.menu}
          data-header-capsule-menu=""
          className="pointer-events-auto rounded-t-none rounded-b-[1.125rem] border-0 bg-foreground p-3 text-background shadow-[0_1rem_1.5rem_-0.5rem_rgb(0_0_0/0.3)] md:rounded-2xl xl:hidden"
        >
          <nav aria-label={labels.navigation}>
            <ul className="grid gap-0.5 sm:grid-cols-2 md:grid-cols-3">
              {linkItems(true)}
            </ul>
          </nav>
        </PopoverContent>
      </Popover>
      <HeaderCapsuleMenuDismiss menuId={menuId} />
    </header>
  )
}
