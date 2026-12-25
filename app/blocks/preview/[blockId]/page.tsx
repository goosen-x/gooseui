import { notFound } from "next/navigation"
import { DemoLinkGuard } from "@/components/blocks/demo-link-guard"
import { pick } from "@/i18n/dict"
import {
  getBlockById,
  getBlockComponent,
  getDisplayBlocks,
  hasBlockComponent,
} from "@/lib/blocks"

interface PreviewPageProps {
  params: Promise<{ blockId: string }>
}

export async function generateStaticParams() {
  return getDisplayBlocks().map((block) => ({ blockId: block.id }))
}

export async function generateMetadata({ params }: PreviewPageProps) {
  const { blockId } = await params
  const block = getBlockById(blockId)

  if (!block) {
    return { title: "Block Not Found" }
  }

  return {
    title: `${block.name} - GooseUI Blocks`,
    description: pick(block.description, "en"),
    robots: { index: false },
  }
}

export default async function PreviewPage({ params }: PreviewPageProps) {
  const { blockId } = await params
  const block = getDisplayBlocks().find((item) => item.id === blockId)

  if (!block || !hasBlockComponent(blockId)) {
    notFound()
  }

  const BlockComponent = getBlockComponent(blockId)

  if (!BlockComponent) {
    notFound()
  }

  return (
    <DemoLinkGuard className="min-h-screen bg-background">
      <BlockComponent />
    </DemoLinkGuard>
  )
}
