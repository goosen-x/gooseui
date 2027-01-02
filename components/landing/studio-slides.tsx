import { HTML_SNIPPETS } from "@/components/docs/html-snippets.generated"
import { Chart } from "@/registry/gooseui/ui/chart"
import { CompareSlider } from "@/registry/gooseui/ui/compare-slider"
import { DynamicGridGallery } from "@/registry/gooseui/ui/dynamic-grid-gallery"
import s from "./home.module.css"

const photo = "/demo/carousel/boat.webp"
const src = "https://gooseui.pro" + photo

function samples(slug: string, name: string, body: string, html: string) {
  function react(modules: boolean) {
    const item = modules ? slug + "-css" : slug
    const path = modules ? slug + "/" + slug : slug
    return `// npx shadcn@latest add https://gooseui.pro/r/${item}.json
import { ${name} } from "@/components/ui/${path}"

${body}`
  }
  return { tailwind: react(false), modules: react(true), html }
}

function standalone(
  ru: boolean,
  slug: string,
  title: string,
  html: string,
  styles = "",
) {
  const { css, js } = HTML_SNIPPETS[slug]
  return `<!doctype html>
<html lang="${ru ? "ru" : "en"}">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>
${css}
${styles}
</style>
${html}
${
  js
    ? `<script>
${js}
</script>`
    : ""
}
</html>`
}

function comparison(ru: boolean) {
  const label = ru ? "Сравнить фотографии" : "Compare photos"
  const alt = ru ? "Лодка на горном озере" : "Boat on a mountain lake"
  const body = `const src = "${src}"
const style = { width: "100%", height: "100%", objectFit: "cover" } as const

export default function Example() {
  return (
    <CompareSlider
      sliderLabel="${label}"
      before={<img src={src} alt="" style={{ ...style, filter: "grayscale(1)" }} />}
      after={<img src={src} alt="${alt}" style={style} />}
    />
  )
}`
  const html = `<div class="goose-compare-slider" data-orientation="horizontal" style="--compare-slider-pos: 50%">
  <div class="goose-compare-slider__layer"><img src="${src}" alt="${alt}"></div>
  <div class="goose-compare-slider__layer goose-compare-slider__layer--before"><img src="${src}" alt=""></div>
  <div class="goose-compare-slider__divider" aria-hidden="true"></div>
  <div class="goose-compare-slider__handle" aria-hidden="true">↔</div>
  <input class="goose-compare-slider__input" type="range" min="0" max="100" step="any" value="50" data-step="5" aria-label="${label}">
</div>`
  const styles = `.goose-compare-slider img { width: 100%; height: 100%; object-fit: cover }
.goose-compare-slider__layer--before img { filter: grayscale(1) }`
  return {
    slug: "compare-slider",
    name: "Compare Slider",
    preview: (
      <CompareSlider
        className={s.slider}
        sliderLabel={label}
        before={<img src={photo} alt="" className="grayscale" />}
        after={<img src={photo} alt={alt} fetchPriority="high" />}
      />
    ),
    samples: samples(
      "compare-slider",
      "CompareSlider",
      body,
      standalone(ru, "compare-slider", label, html, styles),
    ),
  }
}

function gallery(ru: boolean) {
  const label = ru ? "Пейзажи" : "Landscapes"
  const items = [
    ["dunes", "Скалы в пустыне", "Desert mesas"],
    ["coast", "Альпийское озеро", "Alpine lake"],
    ["forest", "Лес с высоты", "Forest canopy"],
    ["mountain", "Горный хребет", "Mountain ridge"],
    ["desert", "Долина на закате", "Valley at sunset"],
    ["ocean", "Морские волны", "Ocean waves"],
  ].map(([file, russian, english]) => ({
    src: "/demo/dynamic-grid-gallery/" + file + ".jpg",
    alt: ru ? russian : english,
  }))
  const photos = items.map(({ src, alt }) => ({
    src: "https://gooseui.pro" + src,
    alt,
  }))
  const body = `const items = ${JSON.stringify(photos, null, 2)}

export default function Example() {
  return <DynamicGridGallery items={items} aria-label="${label}" />
}`
  const html = `<div class="goose-dynamic-grid-gallery" data-rows="2" role="group" aria-label="${label}">
${photos
  .map(
    ({
      src,
      alt,
    }) => `  <figure class="goose-dynamic-grid-gallery__cell" tabindex="0" aria-label="${alt}">
    <div class="goose-dynamic-grid-gallery__media">
      <img class="goose-dynamic-grid-gallery__image" src="${src}" alt="${alt}">
    </div>
  </figure>`,
  )
  .join("\n")}
</div>`
  return {
    slug: "dynamic-grid-gallery",
    name: "Dynamic Grid Gallery",
    preview: (
      <DynamicGridGallery
        items={items}
        aria-label={label}
        className={s.gallery}
      />
    ),
    samples: samples(
      "dynamic-grid-gallery",
      "DynamicGridGallery",
      body,
      standalone(ru, "dynamic-grid-gallery", label, html),
    ),
  }
}

function chart(ru: boolean) {
  const title = ru ? "Посетители по месяцам" : "Visitors per month"
  const categories = ru
    ? ["Янв", "Фев", "Мар", "Апр", "Май", "Июн"]
    : ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]
  const series = [
    {
      name: ru ? "Компьютеры" : "Desktop",
      values: [186, 305, 237, 273, 209, 314],
    },
    { name: ru ? "Телефоны" : "Mobile", values: [80, 200, 120, 190, 130, 140] },
  ]
  const body = `export default function Example() {
  return (
    <Chart
      title="${title}"
      categories={${JSON.stringify(categories)}}
      series={${JSON.stringify(series, null, 2).replaceAll("\n", "\n      ")}}
    />
  )
}`
  const html = HTML_SNIPPETS.chart.html
  const labels: Record<string, string> = {
    "Visitors per month": title,
    Category: "Месяц",
    Desktop: series[0].name,
    Mobile: series[1].name,
    ...Object.fromEntries(
      ["Jan", "Feb", "Mar", "Apr", "May", "Jun"].map((key, i) => [
        key,
        categories[i],
      ]),
    ),
  }
  return {
    slug: "chart",
    name: "Chart",
    preview: (
      <Chart
        title={title}
        categoryHeader={ru ? "Месяц" : "Month"}
        categories={categories}
        series={series}
        className={s.chart}
      />
    ),
    samples: samples(
      "chart",
      "Chart",
      body,
      standalone(
        ru,
        "chart",
        title,
        ru
          ? html.replace(
              /Visitors per month|Category|Desktop|Mobile|Jan|Feb|Mar|Apr|May|Jun/g,
              (word) => labels[word],
            )
          : html,
      ),
    ),
  }
}

export function studioSlides(ru: boolean) {
  return [comparison(ru), gallery(ru), chart(ru)]
}
