import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from "@/registry/gooseui/ui/code-block"

export default function CardPreview() {
  return (
    <CodeBlock
      className="w-full max-w-48"
      language="ts"
      code={"if (dirty) {\n  await save();\n}"}
      lineNumbers
    >
      <CodeBlockHeader className="px-2 py-1">
        <CodeBlockTitle>save.ts</CodeBlockTitle>
        <CodeBlockCopyButton className="size-5" />
      </CodeBlockHeader>
      <CodeBlockContent className="py-1.5 text-[.6875rem] leading-4 [&_[data-slot=code-block-line]]:min-h-4 [&_[data-slot=code-block-line]]:px-1.5 [&_[data-slot=code-block-line]>span:first-child]:w-5 [&_[data-slot=code-block-line]>span:first-child]:pe-2" />
    </CodeBlock>
  )
}
