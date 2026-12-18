import { Avatar, AvatarFallback, AvatarImage } from "@/registry/gooseui/ui/avatar"

export default function Example() {
  return (
    <Avatar>
      <AvatarImage src="https://gooseui.pro/demo/avatar-group/amara-okafor.webp" alt="Amara Okafor" />
      <AvatarFallback>AO</AvatarFallback>
    </Avatar>
  )
}
