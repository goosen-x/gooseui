const STYLES = `/* The host establishes an isolated stacking context. The sky is static except for the small lights. */
[data-slot="star-field"] {
  container-type: size;
  /* Resolve system colors locally, even on a light page. */
  color-scheme: dark;
  background: var(--star-sky, Canvas);
  color: var(--star-color, CanvasText);
}

[data-slot="star-field"]::before {
  content: "";
  position: absolute;
  inset: 0;
  /* Break up tile rows without animating or filtering the whole field. */
  mask-image: repeating-linear-gradient(123deg, currentColor, transparent 3.1rem, currentColor 5.7rem, currentColor 8.3rem);
  --dust: color-mix(in srgb, currentColor 52%, transparent);
  --dim: color-mix(in srgb, currentColor 32%, transparent);
  background:
    radial-gradient(circle at 37% 53%, var(--dust) 0.02rem, transparent 0.094rem) 0 0 / 8.4rem 12.1rem,
    radial-gradient(circle at 93% 54%, var(--dim) 0.011rem, transparent 0.071rem) 0 0 / 5.3rem 5.8rem,
    radial-gradient(circle at 17% 32%, var(--dust) 0.02rem, transparent 0.085rem) 0 0 / 11.3rem 10.1rem,
    radial-gradient(circle at 82% 19%, var(--dim), transparent 0.068rem) 0 0 / 6.7rem 7.3rem,
    radial-gradient(circle at 55% 83%, var(--dust), transparent 0.063rem) 0 0 / 9.7rem 5.3rem,
    radial-gradient(circle at 31% 73%, var(--dim) 0.014rem, transparent 0.077rem) 0 0 / 13.1rem 11.7rem,
    radial-gradient(circle at 74% 48%, var(--dust), transparent 0.098rem) 0 0 / 15.7rem 14.3rem,
    radial-gradient(circle at 29% 14%, var(--dim), transparent 0.062rem) 0 0 / 8.3rem 9.1rem;
}

[data-slot="star-field"] > span {
  position: absolute;
  inset: 0 auto auto 0;
  inline-size: 2.5rem;
  block-size: 2.5rem;
  margin: -1.25rem;
  --core: var(--star-core, currentColor);
  --haze: color-mix(in srgb, currentColor 32%, transparent);
  --rim: color-mix(in srgb, currentColor 7%, transparent);
  --ray: color-mix(in srgb, currentColor 68%, transparent);
  background: radial-gradient(circle, var(--core) 0.045rem, currentColor 0.076rem, var(--haze) 0.146rem, var(--rim) 0.43rem, transparent 1.18rem);
  opacity: 0.62;
  transform: translate(var(--a)) scale(0.7);
}

/* Tapered diffraction streaks with a faint, shorter secondary pair. */
[data-slot="star-field"] > span::before,
[data-slot="star-field"] > span::after {
  content: "";
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse 47% 2.45%, var(--core), var(--ray) 21%, var(--rim) 73%, transparent),
    radial-gradient(ellipse 2.1% 39%, var(--core), var(--ray) 15%, var(--rim) 76%, transparent);
  transform: rotate(-7deg);
}
[data-slot="star-field"] > span::after {
  transform: rotate(38deg) scale(0.46);
  opacity: 0.44;
}
[data-slot="star-field"] > span:nth-child(3n) {
  color: var(--star-accent, color-mix(in srgb, var(--primary) 38%, CanvasText));
}
[data-slot="star-field"] > span:nth-child(even)::before {
  transform: rotate(-7deg) scale(0.66, 0.87);
  opacity: 0.7;
}
[data-slot="star-field"] > span:nth-child(4n + 1)::before,
[data-slot="star-field"] > span:nth-child(4n + 1)::after {
  content: none;
}

/* Static coordinates keep the pattern stable during hydration. Every point
   is used once per long cycle. A light changes place only while invisible. */
[data-slot="star-field"] > span:nth-child(1) {
  --period: 74s;
  --phase: -47.2s;
  --a: 7cqw, min(11cqh, 4.84rem);
  --b: 35cqw, min(96cqh, 42.24rem);
  --c: 96cqw, min(96cqh, 42.24rem);
  --d: 68cqw, min(5cqh, 2.2rem);
  --e: 49cqw, min(69cqh, 30.36rem);
  --f: 23cqw, min(35cqh, 15.4rem);
  --g: 89cqw, min(96cqh, 42.24rem);
  --h: 65cqw, min(59cqh, 25.96rem);
}
[data-slot="star-field"] > span:nth-child(2) {
  --period: 68s;
  --phase: -18.1s;
  --a: 22cqw, min(4cqh, 1.76rem);
  --b: 70cqw, min(34cqh, 14.96rem);
  --c: 31cqw, min(15cqh, 6.6rem);
  --d: 87cqw, min(44cqh, 19.36rem);
  --e: 31cqw, min(26cqh, 11.44rem);
  --f: 57cqw, min(64cqh, 28.16rem);
  --g: 45cqw, min(18cqh, 7.92rem);
  --h: 80cqw, min(96cqh, 42.24rem);
}
[data-slot="star-field"] > span:nth-child(3) {
  --period: 82s;
  --phase: -49.3s;
  --a: 92cqw, min(14cqh, 6.16rem);
  --b: 42cqw, min(60cqh, 26.4rem);
  --c: 61cqw, min(22cqh, 9.68rem);
  --d: 16cqw, min(50cqh, 22rem);
  --e: 70cqw, min(16cqh, 7.04rem);
  --f: 13cqw, min(4cqh, 1.76rem);
  --g: 61cqw, min(33cqh, 14.52rem);
  --h: 70cqw, min(94cqh, 41.36rem);
}
[data-slot="star-field"] > span:nth-child(4) {
  --period: 72s;
  --phase: -34.2s;
  --a: 41cqw, min(26cqh, 11.44rem);
  --b: 80cqw, min(53cqh, 23.32rem);
  --c: 5cqw, min(76cqh, 33.44rem);
  --d: 41cqw, min(7cqh, 3.08rem);
  --e: 28cqw, min(87cqh, 38.28rem);
  --f: 11cqw, min(21cqh, 9.24rem);
  --g: 81cqw, min(67cqh, 29.48rem);
  --h: 35cqw, min(66cqh, 29.04rem);
}
[data-slot="star-field"] > span:nth-child(5) {
  --period: 78s;
  --phase: -39.8s;
  --a: 3cqw, min(47cqh, 20.68rem);
  --b: 54cqw, min(8cqh, 3.52rem);
  --c: 19cqw, min(84cqh, 36.96rem);
  --d: 69cqw, min(51cqh, 22.44rem);
  --e: 27cqw, min(67cqh, 29.48rem);
  --f: 92cqw, min(4cqh, 1.76rem);
  --g: 54cqw, min(94cqh, 41.36rem);
  --h: 73cqw, min(43cqh, 18.92rem);
}
[data-slot="star-field"] > span:nth-child(6) {
  --period: 87s;
  --phase: -85.8s;
  --a: 81cqw, min(6cqh, 2.64rem);
  --b: 27cqw, min(44cqh, 19.36rem);
  --c: 73cqw, min(65cqh, 28.6rem);
  --d: 30cqw, min(58cqh, 25.52rem);
  --e: 97cqw, min(68cqh, 29.92rem);
  --f: 54cqw, min(79cqh, 34.76rem);
  --g: 63cqw, min(13cqh, 5.72rem);
  --h: 72cqw, min(78cqh, 34.32rem);
}
[data-slot="star-field"] > span:nth-child(7) {
  --period: 70s;
  --phase: -64.7s;
  --a: 97cqw, min(53cqh, 23.32rem);
  --b: 48cqw, min(87cqh, 38.28rem);
  --c: 80cqw, min(23cqh, 10.12rem);
  --d: 21cqw, min(18cqh, 7.92rem);
  --e: 86cqw, min(31cqh, 13.64rem);
  --f: 43cqw, min(96cqh, 42.24rem);
  --g: 37cqw, min(48cqh, 21.12rem);
  --h: 96cqw, min(43cqh, 18.92rem);
}
[data-slot="star-field"] > span:nth-child(8) {
  --period: 83s;
  --phase: -18.2s;
  --a: 17cqw, min(67cqh, 29.48rem);
  --b: 58cqw, min(53cqh, 23.32rem);
  --c: 7cqw, min(62cqh, 27.28rem);
  --d: 87cqw, min(88cqh, 38.72rem);
  --e: 36cqw, min(37cqh, 16.28rem);
  --f: 80cqw, min(38cqh, 16.72rem);
  --g: 9cqw, min(84cqh, 36.96rem);
  --h: 65cqw, min(43cqh, 18.92rem);
}
[data-slot="star-field"] > span:nth-child(9) {
  --period: 76s;
  --phase: -75.5s;
  --a: 62cqw, min(72cqh, 31.68rem);
  --b: 16cqw, min(32cqh, 14.08rem);
  --c: 90cqw, min(64cqh, 28.16rem);
  --d: 17cqw, min(96cqh, 42.24rem);
  --e: 8cqw, min(39cqh, 17.16rem);
  --f: 50cqw, min(33cqh, 14.52rem);
  --g: 9cqw, min(53cqh, 23.32rem);
  --h: 75cqw, min(7cqh, 3.08rem);
}
[data-slot="star-field"] > span:nth-child(10) {
  --period: 80s;
  --phase: -69.4s;
  --a: 77cqw, min(88cqh, 38.72rem);
  --b: 95cqw, min(34cqh, 14.96rem);
  --c: 45cqw, min(43cqh, 18.92rem);
  --d: 80cqw, min(76cqh, 33.44rem);
  --e: 14cqw, min(76cqh, 33.44rem);
  --f: 50cqw, min(53cqh, 23.32rem);
  --g: 15cqw, min(13cqh, 5.72rem);
  --h: 73cqw, min(57cqh, 25.08rem);
}
[data-slot="star-field"] > span:nth-child(11) {
  --period: 67s;
  --phase: -34.2s;
  --a: 6cqw, min(93cqh, 40.92rem);
  --b: 62cqw, min(92cqh, 40.48rem);
  --c: 3cqw, min(27cqh, 11.88rem);
  --d: 51cqw, min(24cqh, 10.56rem);
  --e: 41cqw, min(78cqh, 34.32rem);
  --f: 90cqw, min(55cqh, 24.2rem);
  --g: 36cqw, min(87cqh, 38.28rem);
  --h: 88cqw, min(23cqh, 10.12rem);
}
[data-slot="star-field"] > span:nth-child(12) {
  --period: 85s;
  --phase: -36.7s;
  --a: 94cqw, min(79cqh, 34.76rem);
  --b: 33cqw, min(76cqh, 33.44rem);
  --c: 56cqw, min(40cqh, 17.6rem);
  --d: 68cqw, min(85cqh, 37.4rem);
  --e: 97cqw, min(22cqh, 9.68rem);
  --f: 22cqw, min(57cqh, 25.08rem);
  --g: 88cqw, min(73cqh, 32.12rem);
  --h: 85cqw, min(15cqh, 6.6rem);
}

@keyframes goose-star-shimmer {
  0%, 10%, 100% { opacity: 0; transform: translate(var(--a)) scale(0.46); }
  4.1% { opacity: 1; transform: translate(var(--a)) scale(1); }
  13%, 22% { opacity: 0; transform: translate(var(--b)) scale(0.48); }
  16.7% { opacity: 0.78; transform: translate(var(--b)) scale(0.72); }
  24%, 34.5% { opacity: 0; transform: translate(var(--c)) scale(0.44); }
  28.4% { opacity: 0.94; transform: translate(var(--c)) scale(0.95); }
  38%, 47.5% { opacity: 0; transform: translate(var(--d)) scale(0.54); }
  41.6% { opacity: 0.87; transform: translate(var(--d)) scale(0.83); }
  49%, 60% { opacity: 0; transform: translate(var(--e)) scale(0.45); }
  53.8% { opacity: 1; transform: translate(var(--e)) scale(1.08); }
  63%, 72.5% { opacity: 0; transform: translate(var(--f)) scale(0.51); }
  67.2% { opacity: 0.82; transform: translate(var(--f)) scale(0.77); }
  75%, 84% { opacity: 0; transform: translate(var(--g)) scale(0.46); }
  78.9% { opacity: 0.97; transform: translate(var(--g)) scale(0.91); }
  88%, 98% { opacity: 0; transform: translate(var(--h)) scale(0.52); }
  92.4% { opacity: 0.88; transform: translate(var(--h)) scale(0.86); }
}

@media (prefers-reduced-motion: no-preference) {
  [data-slot="star-field"] > span {
    animation: goose-star-shimmer var(--period) ease-in-out var(--phase) infinite;
  }
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="star-field"] > span {
    animation: none;
  }
}
`

/** Place inside a positioned, isolated container. */
export function StarField({ className }: { className?: string }) {
  return (
    <div
      data-slot="star-field"
      aria-hidden="true"
      className={[
        "pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span />
      <span />
      <span />
      <span />
      <span />
      <span />
      <span />
      <span />
      <span />
      <span />
      <span />
      <span />
      <style href="gooseui-star-field" precedence="default">
        {STYLES}
      </style>
    </div>
  )
}
