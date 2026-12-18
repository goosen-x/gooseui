import { Pagination } from "@/registry/gooseui/ui/pagination"

export default function Example() {
  return <Pagination page={5} pageCount={20} href="/blog?page={page}" />
}
