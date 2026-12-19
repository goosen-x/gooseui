import Clinic from "./clinic"
import { schedule } from "./schedule"
export default function Page() {
  return <Clinic initial={schedule(new Date())} />
}
