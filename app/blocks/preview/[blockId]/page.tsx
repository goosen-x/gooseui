import { notFound } from "next/navigation"
import { DemoLinkGuard } from "@/components/blocks/demo-link-guard"
import { pick } from "@/i18n/dict"
import {
  getBlockById,
  getBlockComponent,
  getDisplayBlocks,
  hasBlockComponent,
} from "@/lib/blocks"
import { findBlockExample, getBlockExamples } from "@/lib/blocks/examples"

interface PreviewPageProps {
  params: Promise<{ blockId: string }>
}

export async function generateStaticParams() {
  return getDisplayBlocks().flatMap((block) =>
    [block, ...getBlockExamples(block.id)].map(({ id }) => ({ blockId: id })),
  )
}

export async function generateMetadata({ params }: PreviewPageProps) {
  const { blockId } = await params
  const block = getBlockById(findBlockExample(blockId)?.blockId ?? blockId)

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
  const found = findBlockExample(blockId)
  const id = found?.blockId ?? blockId
  const block = getDisplayBlocks().find((item) => item.id === id)

  if (!block || !hasBlockComponent(id)) {
    notFound()
  }

  const BlockComponent = found?.example.Component ?? getBlockComponent(id)

  if (!BlockComponent) {
    notFound()
  }

  return (
    <DemoLinkGuard className="min-h-screen bg-background">
      <BlockComponent />
    </DemoLinkGuard>
  )
}
