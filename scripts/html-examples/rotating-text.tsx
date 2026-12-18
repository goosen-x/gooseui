import { RotatingText } from "@/registry/gooseui/effects/rotating-text"

export default function Hero() {
  return (
    <h1 className="text-4xl font-semibold">
      Build{" "}
      <RotatingText
        words={["websites", "apps", "dashboards", "stores"]}
        className="text-primary"
      />{" "}
      that people enjoy
    </h1>
  )
}
