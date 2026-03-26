'use client'

import * as React from 'react'

import { exportCanvasPng } from '@/lib/export'
import { Button } from '@/components/ui/button'

export function ExportButton(props: {
  canvasRef: React.RefObject<HTMLDivElement | null>
  onExportingChange: (v: boolean) => void
}) {
  const { canvasRef, onExportingChange } = props
  const [busy, setBusy] = React.useState(false)

  const onClick = async () => {
    if (!canvasRef.current) return
    setBusy(true)
    await exportCanvasPng({
      node: canvasRef.current,
      filename: 'hypecard.png',
      scale: 2,
      beforeCapture: () => onExportingChange(true),
      afterCapture: () => onExportingChange(false),
    }).finally(() => setBusy(false))
  }

  return (
    <Button
      variant="primary"
      size="lg"
      className="w-full"
      onClick={onClick}
      disabled={busy}
    >
      {busy ? 'Exporting…' : 'Download PNG'}
    </Button>
  )
}

