// Minimal builders for Lexical rich text, used for content written by migrations.

type Node = { type: string; version: number; [k: string]: unknown }

const text = (value: string, format = 0): Node => ({
  type: 'text',
  detail: 0,
  format,
  mode: 'normal',
  style: '',
  text: value,
  version: 1,
})

const block = { direction: 'ltr' as const, format: '' as const, indent: 0, version: 1 }

export const heading = (value: string, tag: 'h1' | 'h2' | 'h3' | 'h4' = 'h2'): Node => ({
  type: 'heading',
  tag,
  children: [text(value)],
  ...block,
})

export const bold = (value: string) => text(value, 1)
export const plain = (value: string) => text(value)

export const linkTo = (label: string, url: string, newTab = false): Node => ({
  type: 'link',
  fields: { linkType: 'custom', url, newTab },
  children: [text(label)],
  ...block,
  version: 3,
})

export const inline = (type: 'paragraph' | 'heading', children: Node[], tag?: 'h2'): Node => ({
  type,
  ...(tag ? { tag } : { textFormat: 0 }),
  children,
  ...block,
})

// Each line becomes its own line inside one paragraph.
export const paragraph = (...lines: string[]): Node => ({
  type: 'paragraph',
  textFormat: 0,
  children: lines.flatMap((line, i) =>
    i === 0 ? [text(line)] : [{ type: 'linebreak', version: 1 }, text(line)],
  ),
  ...block,
})

export const richText = (...children: Node[]) => ({
  root: { type: 'root', children, ...block },
})
