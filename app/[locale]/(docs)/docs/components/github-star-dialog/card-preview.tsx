"use client"

import { useLocale } from "next-intl"

// Static miniature of the dialog: aurora dots, the counter, the title and the button
export default function CardPreview() {
  const ru = useLocale() === "ru"
  return (
    <div className="flex h-full items-center justify-center">
      <div className="relative w-44 overflow-hidden rounded-2xl border border-white/10 bg-[#06080c] px-3 pt-5 pb-3 text-center text-white shadow-md">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,rgb(255_255_255/.1)_1px,transparent_1.4px)] bg-[length:9px_9px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 [mask-image:radial-gradient(circle,#000_1px,transparent_1.4px)] [mask-size:9px_9px]"
          aria-hidden="true"
        >
          <div className="absolute -top-4 -left-6 h-16 w-28 rounded-full bg-primary blur-xl" />
          <div className="absolute top-2 -right-8 h-16 w-28 rounded-full bg-cyan-400 blur-xl" />
          <div className="absolute top-12 left-2 h-12 w-32 rounded-full bg-violet-400 blur-xl" />
        </div>
        <div
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,transparent_40%,#06080c_80%)]"
          aria-hidden="true"
        />
        <div className="relative">
          <div className="text-4xl leading-none font-black tracking-tighter tabular-nums [text-shadow:0_0_1rem_var(--primary)]">
            33
          </div>
          <p className="mt-3 text-sm font-bold">
            {ru ? "Станьте 34-м" : "Be the 34th"}
          </p>
          <div className="mt-2 flex h-6 items-center justify-center gap-1 rounded-md bg-white text-[0.625rem] font-semibold text-zinc-950">
            <span className="text-amber-500">★</span>
            {ru ? "Поставить звезду" : "Star on GitHub"}
          </div>
        </div>
      </div>
    </div>
  )
}
