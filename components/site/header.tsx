import { GitHubStars } from "@/components/github-stars"
import { Link } from "@/i18n/navigation"
import { siteConfig } from "@/lib/config/navigation"
import { getGitHubStars } from "@/lib/github"
import { HeaderNav } from "./header-nav"
import { LanguageSwitcher } from "./language-switcher"
import { MobileNav } from "./mobile-nav"
import { SiteSearch } from "./site-search"

export async function SiteHeader({
  pagesEnabled = false,
}: {
  pagesEnabled?: boolean
}) {
  const stars = await getGitHubStars("gooselabs-x", "gooseui")

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background [-webkit-backdrop-filter:blur(12px)_saturate(1.5)] [backdrop-filter:blur(12px)_saturate(1.5)] supports-[backdrop-filter]:bg-background/90 supports-[-webkit-backdrop-filter]:bg-background/90">
      <div className="mx-auto flex h-14 max-w-screen-2xl items-center px-4 md:px-8">
        <Link href="/" className="flex items-center gap-2">
          <img
            src="/favicon/favicon.svg"
            alt=""
            className="h-5 w-auto dark:invert"
          />
          <span className="font-bold">{siteConfig.name}</span>
        </Link>
        <div className="flex flex-1 items-center justify-end space-x-4">
          <HeaderNav pagesEnabled={pagesEnabled} />
          <div className="hidden md:flex">
            <SiteSearch />
          </div>
          <GitHubStars
            owner="gooselabs-x"
            repo="gooseui"
            initialStars={stars}
            className="hidden shrink-0 sm:flex"
          />
          <LanguageSwitcher className="hidden lg:inline-flex" />
          <MobileNav pagesEnabled={pagesEnabled} />
        </div>
      </div>
    </header>
  )
}
