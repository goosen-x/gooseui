import { Avatar, AvatarGroup } from "@/registry/gooseui/ui/avatar-group"

const people = [
  { name: "Amara Okafor", photo: "amara-okafor", online: true },
  { name: "Mei Tanaka", photo: "mei-tanaka", online: false },
  { name: "Ravi Iyer", photo: "ravi-iyer", online: true },
  { name: "Jonas Weber", photo: "jonas-weber", online: false },
  { name: "Hana Novak", photo: null, online: false },
  { name: "Ethan Cole", photo: null, online: false },
  { name: "Sofia Lindqvist", photo: null, online: false },
]

export default function Example() {
  return (
    <AvatarGroup max={5} aria-label="Team">
      {people.map((person) => (
        <Avatar
          key={person.name}
          name={person.name}
          src={
            person.photo
              ? `https://gooseui.pro/demo/avatar-group/${person.photo}.webp`
              : undefined
          }
          status={person.online ? "online" : undefined}
        />
      ))}
    </AvatarGroup>
  )
}
