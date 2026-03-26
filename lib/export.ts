import html2canvas from 'html2canvas'

export async function exportCanvasPng(opts: {
  node: HTMLDivElement
  filename?: string
  scale?: number
  beforeCapture?: () => void
  afterCapture?: () => void
}) {
  const { node, filename = 'hypecard.png', scale = 2, beforeCapture, afterCapture } = opts

  beforeCapture?.()
  try {
    const canvas = await html2canvas(node, {
      scale,
      backgroundColor: null,
      useCORS: false,
      logging: false,
      onclone: (_doc, clonedEl) => {
        // Force export subtree to only use rgb/rgba colors to avoid html2canvas parsing issues
        // with modern CSS color functions (e.g., oklab/color-mix from Tailwind).
        const el = clonedEl as HTMLElement
        el.querySelectorAll<HTMLElement>('*').forEach((n) => {
          const style = n.style
          if (style) {
            if (style.color?.includes('oklab') || style.color?.includes('oklch')) style.color = ''
            if (style.backgroundColor?.includes('oklab') || style.backgroundColor?.includes('oklch'))
              style.backgroundColor = ''
            if (style.borderColor?.includes('oklab') || style.borderColor?.includes('oklch'))
              style.borderColor = ''
          }
        })
      },
    })

    const blob: Blob | null = await new Promise((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/png'),
    )
    if (!blob) throw new Error('Failed to export PNG')

    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  } finally {
    afterCapture?.()
  }
}

