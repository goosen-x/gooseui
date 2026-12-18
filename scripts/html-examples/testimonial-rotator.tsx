import { TestimonialRotator } from "@/registry/gooseui/ui/testimonial-rotator"

const items = [
  {
    quote: "We shipped the redesign two weeks early.",
    author: "Tom Becker",
    role: "Product manager, Quietbyte",
    avatar: "https://gooseui.pro/demo/testimonial-rotator/tom-becker.webp",
  },
  {
    quote: "Support answered faster than our own team chat.",
    author: "Priya Nair",
    role: "Founder, Little Orbit",
    avatar: "https://gooseui.pro/demo/testimonial-rotator/priya-nair.webp",
  },
]

export default function Example() {
  return <TestimonialRotator items={items} />
}
