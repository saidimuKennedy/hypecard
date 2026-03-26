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
      onclone: (doc, clonedEl) => {
        // html2canvas cannot render <textarea> content reliably.
        // Replace every textarea in the clone with a plain <div> that has the
        // same inline styles so text renders and wraps exactly as in the preview.
        clonedEl.querySelectorAll<HTMLTextAreaElement>('textarea').forEach((ta) => {
          const div = doc.createElement('div')
          div.textContent = ta.value
          // Copy all inline styles set by our component
          div.style.cssText = ta.style.cssText
          div.style.whiteSpace = 'pre-wrap'
          div.style.wordBreak = 'break-word'
          div.style.overflow = 'visible'
          div.style.width = '100%'
          ta.parentNode?.replaceChild(div, ta)
        })

        // Fix modern CSS color functions that html2canvas can't parse (e.g. oklch from Tailwind).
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

