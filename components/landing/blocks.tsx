"use client"

import { ArrowRight, Clock3, Palette, UsersRound } from "lucide-react"
import { useState } from "react"
import { Link } from "@/i18n/navigation"
import { FeatureBento } from "@/registry/gooseui/blocks/features/feature-bento"
import { FeatureList } from "@/registry/gooseui/blocks/features/feature-list"
import { Tabs, TabsList, TabsTrigger } from "@/registry/gooseui/ui/tabs"
import s from "./home.module.css"

export function Blocks({ ru }: { ru: boolean }) {
  const [layout, set] = useState("feature-list")
  const items = [
    {
      id: "time",
      icon: Clock3,
      title: ru ? "Два часа за кругом" : "Two hours at the wheel",
      description: ru
        ? "Покажем, как отцентрировать глину и вытянуть стенки чашки."
        : "Learn how to center the clay and pull up the walls of a cup.",
    },
    {
      id: "group",
      icon: UsersRound,
      title: ru ? "До шести человек" : "Up to six people",
      description: ru
        ? "У каждого свой круг. Мастер успеет помочь каждому участнику."
        : "Everyone gets their own wheel and personal guidance from the instructor.",
    },
    {
      id: "glaze",
      icon: Palette,
      title: ru ? "Глазурь на выбор" : "Your choice of glaze",
      description: ru
        ? "Выберите цвет по образцам в мастерской. Обжиг входит в стоимость."
        : "Pick a color from the samples in the studio. Firing is included.",
    },
  ]
  const Block = layout === "feature-list" ? FeatureList : FeatureBento
  return (
    <section id="blocks" className={s.section}>
      <div className={s.sectionTop}>
        <div className={s.heading}>
          <p className={s.kicker}>{ru ? "Готовые блоки" : "Page blocks"}</p>
          <h2>
            {ru
              ? "Один текст, разные макеты"
              : "Same content, different layouts"}
          </h2>
          <p>
            {ru
              ? "Для страницы мастерской мы взяли блок с преимуществами. Смените макет и посмотрите, как те же три пункта выглядят в другой вёрстке."
              : "This pottery studio uses a feature block. Switch layouts to see the same three points in a different arrangement."}
          </p>
        </div>
        <Tabs value={layout} onValueChange={set}>
          <TabsList aria-label={ru ? "Макет блока" : "Block layout"}>
            <TabsTrigger value="feature-list">
              {ru ? "Колонки" : "Columns"}
            </TabsTrigger>
            <TabsTrigger value="feature-bento">
              {ru ? "Плитка" : "Bento"}
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      <div className={s.block}>
        <Block items={items} title={null} />
      </div>
      <div className={s.bar}>
        <Link className={s.link} href={"/docs/blocks/content/" + layout}>
          {layout === "feature-list" ? "Feature List" : "Feature Bento"}
          <ArrowRight aria-hidden />
        </Link>
        <Link className={s.link} href="/docs/blocks">
          {ru ? "Все блоки" : "All blocks"}
          <ArrowRight aria-hidden />
        </Link>
      </div>
    </section>
  )
}
