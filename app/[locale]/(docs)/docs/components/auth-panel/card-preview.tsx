import { useLocale } from "next-intl"
import { AuthPanel } from "@/registry/gooseui/ui/auth-panel"
import { Button } from "@/registry/gooseui/ui/button"
import { Input } from "@/registry/gooseui/ui/input"

export default function AuthPanelPreview() {
  const ru = useLocale() === "ru"
  return (
    <div inert className="w-full max-w-60">
      <AuthPanel
        title={ru ? "Вход" : "Sign in"}
        heading="h3"
        embedded
        className="[&_[data-slot=auth-content]]:gap-1 [&_h3]:text-lg"
      >
        <div className="grid gap-2">
          <Input
            type="email"
            placeholder="name@example.com"
            aria-label={ru ? "Почта" : "Email"}
            readOnly
          />
          <Button type="button" size="sm">
            {ru ? "Получить код" : "Get code"}
          </Button>
        </div>
      </AuthPanel>
    </div>
  )
}
