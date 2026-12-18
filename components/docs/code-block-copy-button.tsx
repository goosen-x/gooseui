"use client"

import { useCopyToast } from "@/hooks/use-copy-toast"
import { CodeBlockCopyButton } from "@/registry/gooseui/ui/code-block.client"

export function DocsCodeBlockCopyButton() {
  const copyToast = useCopyToast()
  return <CodeBlockCopyButton {...copyToast()} />
}
