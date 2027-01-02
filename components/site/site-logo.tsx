import { Link } from "@/i18n/navigation"
import { siteConfig } from "@/lib/config/navigation"
import { cn } from "@/lib/utils"

export function SiteLogo({
  className,
  onClick,
}: {
  className?: string
  onClick?: () => void
}) {
  return (
    <Link
      href="/"
      className={cn(
        "flex w-fit cursor-pointer items-center gap-2 rounded-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
        className,
      )}
      onClick={onClick}
    >
      <img
        src="/favicon/favicon.svg"
        alt=""
        className="h-5 w-auto dark:invert"
      />
      <span className="font-bold">{siteConfig.name}</span>
    </Link>
  )
}
