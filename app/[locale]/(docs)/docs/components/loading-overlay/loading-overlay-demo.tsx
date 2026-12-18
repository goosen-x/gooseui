"use client"

import { useEffect, useRef, useState } from "react"
import { customToast } from "@/lib/toast"
import { Button } from "@/registry/gooseui/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/registry/gooseui/ui/card"
import { Input } from "@/registry/gooseui/ui/input"
import { Label } from "@/registry/gooseui/ui/label"
import {
  LoadingOverlay,
  type LoadingOverlayVariant,
} from "@/registry/gooseui/ui/loading-overlay"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/registry/gooseui/ui/toggle-group"

const VARIANTS: LoadingOverlayVariant[] = ["spinner", "dots", "bars"]
const DURATION = 2000

/**
 * Runs a fake request for DURATION ms. While it runs the trigger may sit inside
 * inert content and lose focus, so focus goes back to it when the request ends.
 */
function useFakeRequest(onDone?: () => void) {
  const [loading, setLoading] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const doneRef = useRef(onDone)
  doneRef.current = onDone

  useEffect(() => {
    if (!loading) return
    const id = window.setTimeout(() => {
      setLoading(false)
      doneRef.current?.()
      // the trigger was inert while loading; give focus back if nothing else has it
      requestAnimationFrame(() => {
        if (document.activeElement === document.body) {
          triggerRef.current?.focus()
        }
      })
    }, DURATION)
    return () => window.clearTimeout(id)
  }, [loading])

  return { loading, start: () => setLoading(true), triggerRef }
}

export type LoadingOverlayDemoText = {
  variantLabel: string
  variants: Record<LoadingOverlayVariant, string>
  formTitle: string
  formDescription: string
  nameLabel: string
  nameValue: string
  emailLabel: string
  emailValue: string
  save: string
  saved: string
  label: string
  fullscreenButton: string
  fullscreenText: string
  messageButton: string
  message: string
  uploaded: string
  filesTitle: string
  filesDescription: string
  files: string[]
}

function ProfileForm({
  t,
  loading,
  onSave,
  triggerRef,
}: {
  t: LoadingOverlayDemoText
  loading: boolean
  onSave: () => void
  triggerRef: React.Ref<HTMLButtonElement>
}) {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>{t.formTitle}</CardTitle>
        <CardDescription>{t.formDescription}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="lo-name">{t.nameLabel}</Label>
          <Input id="lo-name" defaultValue={t.nameValue} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="lo-email">{t.emailLabel}</Label>
          <Input id="lo-email" type="email" defaultValue={t.emailValue} />
        </div>
      </CardContent>
      <CardFooter className="justify-end">
        <Button ref={triggerRef} disabled={loading} onClick={onSave}>
          {t.save}
        </Button>
      </CardFooter>
    </Card>
  )
}

export function LoadingOverlayPreviewDemo({
  t,
}: {
  t: LoadingOverlayDemoText
}) {
  const [variant, setVariant] = useState<LoadingOverlayVariant>("spinner")
  const { loading, start, triggerRef } = useFakeRequest(() =>
    customToast.success(t.saved),
  )

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-6 px-4">
      <ToggleGroup
        type="single"
        variant="outline"
        size="sm"
        value={variant}
        onValueChange={(value) => setVariant(value as LoadingOverlayVariant)}
        aria-label={t.variantLabel}
        className="max-w-full flex-wrap"
      >
        {VARIANTS.map((item) => (
          <ToggleGroupItem key={item} value={item}>
            {t.variants[item]}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <LoadingOverlay
        loading={loading}
        variant={variant}
        label={t.label}
        className="w-full rounded-xl"
      >
        <ProfileForm
          t={t}
          loading={loading}
          onSave={start}
          triggerRef={triggerRef}
        />
      </LoadingOverlay>
    </div>
  )
}

export function LoadingOverlayFullscreenDemo({
  t,
}: {
  t: LoadingOverlayDemoText
}) {
  const { loading, start, triggerRef } = useFakeRequest()

  return (
    <LoadingOverlay
      loading={loading}
      fullscreen
      variant="bars"
      label={t.label}
      message={t.message}
      className="flex flex-col items-center gap-3 px-4 text-center"
    >
      <Button ref={triggerRef} variant="outline" onClick={start}>
        {t.fullscreenButton}
      </Button>
      <p className="max-w-sm text-sm text-muted-foreground">
        {t.fullscreenText}
      </p>
    </LoadingOverlay>
  )
}

export function LoadingOverlayMessageDemo({
  t,
}: {
  t: LoadingOverlayDemoText
}) {
  const { loading, start, triggerRef } = useFakeRequest(() =>
    customToast.success(t.uploaded),
  )

  return (
    <div className="w-full max-w-sm px-4">
      <LoadingOverlay
        loading={loading}
        variant="dots"
        label={t.label}
        message={t.message}
        className="rounded-xl"
      >
        <Card>
          <CardHeader>
            <CardTitle>{t.filesTitle}</CardTitle>
            <CardDescription>{t.filesDescription}</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              {t.files.map((file) => (
                <li
                  key={file}
                  className="flex items-center justify-between rounded-md border px-3 py-2"
                >
                  <span className="truncate">{file}</span>
                </li>
              ))}
            </ul>
          </CardContent>
          <CardFooter className="justify-end">
            <Button ref={triggerRef} disabled={loading} onClick={start}>
              {t.messageButton}
            </Button>
          </CardFooter>
        </Card>
      </LoadingOverlay>
    </div>
  )
}
