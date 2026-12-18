import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/registry/gooseui/ui/avatar"

const initials = {
  "alex-morgan": "AM",
  "anna-novak": "AN",
  "mark-kim": "MK",
  maria: "M",
}

export function DemoAvatar({
  person,
  className,
  hoverEffect = false,
}: {
  person: keyof typeof initials
  className?: string
  hoverEffect?: boolean
}) {
  return (
    <Avatar aria-hidden="true" className={className} hoverEffect={hoverEffect}>
      <AvatarImage src={`/demo/avatars/${person}.webp`} alt="" />
      <AvatarFallback>{initials[person]}</AvatarFallback>
    </Avatar>
  )
}
