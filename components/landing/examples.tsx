import { ArrowRight, ArrowUpRight } from "lucide-react"
import { Link } from "@/i18n/navigation"
import { LABS_ENABLED } from "@/lib/config/features"
import s from "./home.module.css"

export function Examples({ ru }: { ru: boolean }) {
  const sites = [
    {
      slug: "pottery",
      photo: "wheel",
      title: ru ? "Мастерская «Круг»" : "Krug pottery studio",
      parts: [
        [ru ? "Преимущества" : "Features", "content/feature-bento"],
        [ru ? "Тарифы" : "Plans", "prices/plans"],
        [ru ? "Этапы" : "Timeline", "content/step-timeline"],
      ],
    },
    {
      slug: "coffee",
      photo: "cover",
      title: ru ? "Кофейня «Вишня»" : "Vishnya coffee shop",
      parts: [
        [ru ? "Обложка" : "Cover", "hero/hero-cover"],
        [ru ? "Меню" : "Menu", "prices/price-list"],
        [ru ? "Контакты" : "Contacts", "footers/footer-contacts"],
      ],
    },
    {
      slug: "clinic",
      photo: "chair",
      title: ru ? "Клиника «Улыбка»" : "Ulybka dental clinic",
      parts: [
        [ru ? "Шапка" : "Header", "headers/header-centered"],
        [ru ? "Услуги" : "Services", "prices/price-list"],
        [ru ? "Вопросы" : "FAQ", "content/faq-cards"],
      ],
    },
  ]
  return (
    <section id="sites" className={s.section}>
      <div className={s.heading}>
        <p className={s.kicker}>{ru ? "Примеры сайтов" : "Example sites"}</p>
        <h2>{ru ? "Что можно собрать на GooseUI" : "Built with GooseUI"}</h2>
        <p>
          {ru
            ? "Три демосайта для малого бизнеса. Под каждым примером есть ссылки на блоки, которые можно взять в свой проект."
            : "Three small business demos. Open the blocks below each example to reuse them in your own project."}
        </p>
      </div>
      <div className={s.sites}>
        {sites.map(({ slug, photo, title, parts }) => {
          const cover = (
            <>
              <img
                width="640"
                height="400"
                src={"/blocks/presets/" + slug + "/" + photo + ".webp"}
                alt=""
                loading="lazy"
              />
              <h3>
                {title}
                {LABS_ENABLED && <ArrowUpRight aria-hidden />}
              </h3>
            </>
          )
          return (
            <article key={slug}>
              {LABS_ENABLED ? (
                <Link
                  href={"/" + slug + "-lab"}
                  prefetch={false}
                  aria-label={
                    ru
                      ? "Открыть демосайт. " + title
                      : "Open " + title + " (in Russian)"
                  }
                >
                  {cover}
                </Link>
              ) : (
                cover
              )}
              <ul>
                {parts.map(([label, path]) => (
                  <li key={path}>
                    <Link className={s.link} href={"/docs/blocks/" + path}>
                      {label}
                      <ArrowRight aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </article>
          )
        })}
      </div>
    </section>
  )
}
