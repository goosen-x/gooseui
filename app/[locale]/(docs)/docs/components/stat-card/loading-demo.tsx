"use client"

import { useEffect, useState } from "react"
import { Button } from "@/registry/gooseui/ui/button"
import { StatCard } from "@/registry/gooseui/ui/stat-card"

type LoadingDemoProps = {
  text: Record<
    | "orders"
    | "than"
    | "bank"
    | "bankText"
    | "refunds"
    | "refundsText"
    | "again",
    string
  >
  locale: string
  labels?: { loading: string; missing: string }
}

/** The first card loads again with the button, the other two never change */
export function LoadingDemo({ text, locale, labels }: LoadingDemoProps) {
  const [loading, setLoading] = useState(false)
  useEffect(() => {
    if (!loading) return
    const timer = setTimeout(() => setLoading(false), 2000)
    return () => clearTimeout(timer)
  }, [loading])
  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,12rem),1fr))] gap-4">
        <StatCard
          state={loading ? "loading" : "ready"}
          label={text.orders}
          value={1284}
          change={12}
          description={text.than}
          locale={locale}
          labels={labels}
        />
        <StatCard
          label={text.bank}
          value={null}
          description={text.bankText}
          labels={labels}
        />
        <StatCard
          label={text.refunds}
          value={0}
          description={text.refundsText}
          locale={locale}
        />
      </div>
      <Button
        size="sm"
        variant="outline"
        className="justify-self-center"
        disabled={loading}
        onClick={() => setLoading(true)}
      >
        {text.again}
      </Button>
    </div>
  )
}
