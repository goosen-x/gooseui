import { ShieldCheck } from "lucide-react"
import { Button } from "@/registry/gooseui/ui/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/registry/gooseui/ui/item"

export default function Example() {
  return (
    <Item variant="outline">
      <ItemMedia variant="icon">
        <ShieldCheck />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>Two-factor authentication</ItemTitle>
        <ItemDescription>Protect the account with a code from an app.</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button size="sm" variant="outline">Enable</Button>
      </ItemActions>
    </Item>
  )
}
