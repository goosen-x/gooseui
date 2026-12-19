"use client"

import * as React from "react"
import styles from "./install-command.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

import { CopyButton } from "../copy-button/copy-button"
import { Tabs, TabsList, TabsTrigger } from "../tabs/tabs"

export type PackageManager = "npm" | "pnpm" | "yarn" | "bun"

export const PACKAGE_MANAGERS: PackageManager[] = ["npm", "pnpm", "yarn", "bun"]

export type InstallCommandLabels = {
  /** Accessible name of the package manager switch. */
  tabs: string
  copy: string
  copied: string
}

const DEFAULT_LABELS: InstallCommandLabels = {
  tabs: "Package manager",
  copy: "Copy command",
  copied: "Copied",
}

const EXEC: Record<PackageManager, string> = {
  npm: "npx",
  pnpm: "pnpm dlx",
  yarn: "yarn dlx",
  bun: "bunx --bun",
}

/** The `shadcn add` command for one package manager. */
export function getInstallCommand(
  packageName: string,
  manager: PackageManager,
): string {
  return `${EXEC[manager]} shadcn@latest add ${packageName}`
}

// Every block with the same storage key, in every open tab, follows one value.
const EVENT = "gooseui:package-manager"

const isManager = (value: unknown): value is PackageManager =>
  PACKAGE_MANAGERS.includes(value as PackageManager)

/**
 * Every command is in the HTML and the radios inside Tabs are native, so
 * before hydration the checked radio still decides the visible command and
 * where the pill sits (it is re-anchored to :checked instead of data-state).
 * Commands share one grid cell and cross-fade, so the height never changes.
 * `data-restoring` turns the motion off while a saved choice is applied.
 */
function TerminalIcon() {
  return (
    <div className={styles.terminal}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={styles.terminalIcon}
      >
        <polyline points="4 17 10 11 4 5" />
        <line x1="12" x2="20" y1="19" y2="19" />
      </svg>
    </div>
  )
}

export type InstallCommandProps = Omit<
  React.ComponentProps<"div">,
  "children" | "onCopy"
> & {
  /** The package or registry URL to add, e.g. `@gooseui/tabs`. */
  packageName: string
  /** Exact commands that replace the generated ones. */
  commands?: Partial<Record<PackageManager, string>>
  /** Manager shown until the user picks one. */
  defaultPm?: PackageManager
  /**
   * localStorage key. When set, the choice is remembered and every block with
   * the same key stays in sync, in this page and in other tabs.
   */
  storageKey?: string
  labels?: Partial<InstallCommandLabels>
  /** Called after a copy. */
  onCopy?: (command: string, manager: PackageManager) => void
  /** Called when the browser refuses to copy. */
  onCopyError?: (error: Error) => void
}

/**
 * Install command with npm, pnpm, yarn and bun tabs. The pill glides between
 * tabs (see Tabs) and the command cross-fades.
 */
export function InstallCommand({
  packageName,
  commands,
  defaultPm = "npm",
  storageKey,
  labels,
  onCopy,
  onCopyError,
  className,
  ...props
}: InstallCommandProps) {
  const text = { ...DEFAULT_LABELS, ...labels }
  const root = React.useRef<HTMLDivElement>(null)
  const [active, setActive] = React.useState<PackageManager>(defaultPm)

  React.useEffect(() => {
    if (!storageKey) return
    const apply = (manager: unknown) => {
      if (isManager(manager)) setActive(manager)
    }
    const read = () => {
      try {
        apply(localStorage.getItem(storageKey))
      } catch {}
    }
    const onSync = (event: Event) => {
      const { key, manager } = (event as CustomEvent).detail
      if (key === storageKey) apply(manager)
    }
    // The saved choice is applied without motion, so the pill does not slide on load
    const block = root.current
    block?.setAttribute("data-restoring", "")
    read()
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() =>
        block?.removeAttribute("data-restoring"),
      )
    })
    addEventListener(EVENT, onSync)
    addEventListener("storage", read)
    return () => {
      cancelAnimationFrame(frame)
      block?.removeAttribute("data-restoring")
      removeEventListener(EVENT, onSync)
      removeEventListener("storage", read)
    }
  }, [storageKey])

  const select = (manager: PackageManager) => {
    setActive(manager)
    if (!storageKey) return
    try {
      localStorage.setItem(storageKey, manager)
    } catch {}
    dispatchEvent(
      new CustomEvent(EVENT, { detail: { key: storageKey, manager } }),
    )
  }

  const getCommand = (manager: PackageManager) =>
    commands?.[manager] ?? getInstallCommand(packageName, manager)

  return (
    <div
      ref={root}
      data-slot="install-command"
      className={cx(styles.root, className)}
      {...props}
    >
      <Tabs
        value={active}
        onValueChange={(value) => select(value as PackageManager)}
        className={styles.tabs}
      >
        <div className={styles.frame}>
          <div className={styles.bar}>
            <div className={styles.lead}>
              <TerminalIcon />
            </div>
            <TabsList
              aria-label={text.tabs}
              className={styles.list}
              indicatorClassName={styles.indicator}
            >
              {PACKAGE_MANAGERS.map((manager) => (
                <TabsTrigger
                  key={manager}
                  value={manager}
                  className={styles.trigger}
                >
                  {manager}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
          <div className={styles.commands}>
            {PACKAGE_MANAGERS.map((manager) => (
              <div key={manager} data-pm={manager} className={styles.command}>
                <pre className={styles.pre}>
                  <code className={styles.code}>{getCommand(manager)}</code>
                </pre>
              </div>
            ))}
          </div>
        </div>
        <CopyButton
          size="sm"
          value={getCommand(active)}
          labels={{ copy: text.copy, copied: text.copied }}
          onCopy={onCopy ? (value) => onCopy(value, active) : undefined}
          onCopyError={onCopyError}
          className={styles.copy}
        />
      </Tabs>
    </div>
  )
}
