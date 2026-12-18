"use client"

import { useLocale } from "next-intl"

// Static miniature of the dialog: aurora dots, the counter, the title and the button
export default function CardPreview() {
  const ru = useLocale() === "ru"
  return (
    <div className="relative w-full max-w-44 overflow-hidden rounded-xl border border-white/10 bg-[#06080c] p-2 text-center text-white shadow-md">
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
        <div className="text-3xl leading-none font-black tracking-tighter tabular-nums [text-shadow:0_0_1rem_var(--primary)]">
          33
        </div>
        <p className="mt-1.5 text-xs leading-4 font-bold">
          {ru ? "Станьте 34-м" : "Be the 34th"}
        </p>
        <div className="mt-1.5 flex h-5.5 items-center justify-center gap-1 rounded-md bg-white text-[.625rem] font-semibold text-zinc-950">
          <span aria-hidden="true" className="text-amber-500">
            ★
          </span>
          <span>{ru ? "Поставить звезду" : "Star on GitHub"}</span>
        </div>
      </div>
    </div>
  )
}
