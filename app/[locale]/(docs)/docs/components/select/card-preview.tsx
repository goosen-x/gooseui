import { Check, ChevronDown, Rocket, User, Users } from "lucide-react"

const options = [
  { icon: User, label: "Hobby", text: "1 project" },
  { icon: Rocket, label: "Pro", text: "Unlimited projects" },
  { icon: Users, label: "Team", text: "SSO, audit log" },
]

export default function CardPreview() {
  return (
    <div className="w-full max-w-48 px-1">
      <div className="flex h-6 items-center gap-1.5 rounded-md border bg-background px-2 text-[.6875rem] shadow-xs">
        <Rocket className="size-3 text-muted-foreground" />
        <span>Pro</span>
        <ChevronDown className="ml-auto size-3 rotate-180 opacity-50" />
      </div>
      <div className="mt-1 rounded-md border bg-popover p-0.5 shadow-md">
        {options.map(({ icon: Icon, label, text }, index) => (
          <div
            key={label}
            className={
              index === 1
                ? "flex items-center gap-1.5 rounded-sm bg-accent px-1.5 py-[.0625rem] text-accent-foreground"
                : "flex items-center gap-1.5 px-1.5 py-[.0625rem]"
            }
          >
            <Icon className="size-3 shrink-0 text-muted-foreground" />
            <div className="min-w-0">
              <div className="text-[.6875rem] leading-3 font-medium">
                {label}
              </div>
              <div className="truncate text-[.5625rem] leading-2.5 text-muted-foreground">
                {text}
              </div>
            </div>
            {index === 1 && (
              <Check className="ml-auto size-3 shrink-0 text-primary" />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
