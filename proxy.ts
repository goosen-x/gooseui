import createMiddleware from "next-intl/middleware"
import { NextResponse, type NextRequest } from "next/server"
import drafts from "./registry.drafts.json"
import decisions from "./review/decisions.json"
import { routing } from "./i18n/routing"
import { PREVIEW } from "./lib/config/features"
import { localPagesHost } from "./lib/config/local-pages"

const intl = createMiddleware(routing)

/** Локализованная 404 для того, что есть в коде, но не опубликовано. */
function unpublished(request: NextRequest) {
  const url = request.nextUrl.clone()
  url.pathname = `${request.nextUrl.pathname.startsWith("/ru/") ? "/ru" : "/en"}/__unpublished__`
  return NextResponse.rewrite(url)
}

export default function proxy(request: NextRequest) {
  if (
    /^\/(?:ru\/|en\/)?docs\/pages(?:\/|$)/.test(request.nextUrl.pathname) &&
    !PREVIEW && !localPagesHost(request.headers)
  ) {
    return new NextResponse(null, { status: 404 })
  }
  if (process.env.NODE_ENV === "production") {
    const match = request.nextUrl.pathname.match(/^\/(?:ru\/|en\/)?docs\/(?:components|effects|hooks)\/([^/]+)\/?$/)
    const draft = drafts.items.some((item) => item.name === match?.[1])
    // The owner looks at drafts on preview before they go to production
    if (match && !(PREVIEW && draft) && (
      (decisions.items as Record<string, { status: string }>)[match[1]]?.status !== "accepted" ||
      draft
    )) {
      return unpublished(request)
    }
  }
  return intl(request)
}

export const config = {
  // Не трогаем API, служебные файлы Next, JSON реестра shadcn (/r/*), превью блоков в iframe, картинки для соцсетей (у них нет языка) и файлы с расширением.
  // Точка считается только в последней части адреса: иначе /index.php/docs доходит до страницы с языком "index.php" и отвечает 500
  matcher: ["/((?!api|_next|_vercel|examples(?:/|$)|r/|review(?:/|$)|blocks/preview|opengraph-image|twitter-image|.*\\.[^/]*$).*)"],
}
