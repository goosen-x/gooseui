import type * as React from "react"
import { WeeklyHoursEditor } from "./weekly-hours.client"

export type WeekDay =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday"
export type DayHours = {
  day: WeekDay
  enabled: boolean
  start: string
  end: string
}
export type WeeklyHoursLabels = {
  legend?: string
  days?: Partial<Record<WeekDay, string>>
  opening?: string
  closing?: string
  closed?: string
  invalidRange?: string
  chooseTime?: string
  hours?: string
  minutes?: string
  done?: string
}
export type WeeklyHoursProps = Omit<
  React.ComponentProps<"fieldset">,
  "defaultValue" | "onChange"
> & {
  value?: DayHours[]
  defaultValue?: DayHours[]
  onValueChange?: (value: DayHours[]) => void
  /** Serializes the entire week into one hidden JSON form field. */
  name?: string
  labels?: WeeklyHoursLabels
  readOnly?: boolean
}

export function WeeklyHours(props: WeeklyHoursProps) {
  return <WeeklyHoursEditor {...props} />
}
