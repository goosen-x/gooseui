import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/registry/gooseui/ui/avatar"

const src = (slug: string) => `/demo/avatar-group/${slug}.webp`

export default function CardPreview() {
  return (
    <div
      className="flex size-full items-center justify-center gap-3"
      aria-hidden="true"
    >
      <Avatar className="size-12">
        <AvatarImage src={src("amara-okafor")} alt="" />
        <AvatarFallback>AO</AvatarFallback>
      </Avatar>
      <Avatar className="size-12 rounded-lg">
        <AvatarImage src={src("lukas-brenner")} alt="" />
        <AvatarFallback className="rounded-lg">LB</AvatarFallback>
      </Avatar>
      <Avatar className="size-12">
        <AvatarFallback>MT</AvatarFallback>
      </Avatar>
    </div>
  )
}
