"use client"

import { useSyncExternalStore } from "react"
import { useCopyToast } from "@/hooks/use-copy-toast"
import {
  InstallCommand as RegistryInstallCommand,
  type InstallCommandProps as RegistryProps,
} from "@/registry/gooseui/ui/install-command"
import draftRegistry from "@/registry.drafts.json"

type InstallCommandProps = Pick<
  RegistryProps,
  "packageName" | "commands" | "defaultPm" | "className"
>

const draftNames = new Set(draftRegistry.items.map((item) => item.name))
const subscribeOrigin = () => () => {}
const browserOrigin = () => window.location.origin
const serverOrigin = () => "https://gooseui.pro"

/**
 * Site wrapper around the registry InstallCommand: adds the copy toast,
 * localized labels and the shared manager choice for every block on the site.
 */
export function InstallCommand(props: InstallCommandProps) {
  const toast = useCopyToast()()
  const origin = useSyncExternalStore(
    subscribeOrigin,
    browserOrigin,
    serverOrigin,
  )
  const slug = props.packageName?.startsWith("@gooseui/")
    ? props.packageName.slice("@gooseui/".length)
    : undefined
  const packageName =
    slug && draftNames.has(slug)
      ? `${origin}/r-drafts/${slug}.json`
      : props.packageName
  return (
    <RegistryInstallCommand
      storageKey="gooseui-package-manager"
      labels={toast.labels}
      onCopy={toast.onCopy}
      onCopyError={toast.onCopyError}
      {...props}
      packageName={packageName}
    />
  )
}
