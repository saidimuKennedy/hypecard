'use client'

import * as React from 'react'
import Draggable, { type DraggableData, type DraggableEvent } from 'react-draggable'
import { QRCodeCanvas } from 'qrcode.react'
import { X } from 'lucide-react'

import type { QROverlay } from '@/lib/types'
import { cn } from '@/lib/utils'

export function DraggableQR(props: {
  qr: QROverlay
  boundsSelector: string
  active: boolean
  exporting: boolean
  onSelect: () => void
  onDelete: () => void
  onMove: (x: number, y: number) => void
}) {
  const { qr, boundsSelector, active, exporting, onSelect, onDelete, onMove } = props
  const nodeRef = React.useRef<HTMLDivElement>(null)

  const handleStop = (_e: DraggableEvent, data: DraggableData) => {
    onMove(data.x, data.y)
  }

  return (
    <Draggable
      nodeRef={nodeRef}
      bounds={boundsSelector}
      position={{ x: qr.x, y: qr.y }}
      onStart={onSelect}
      onMouseDown={onSelect}
      onStop={handleStop}
      cancel="button"
    >
      <div
        ref={nodeRef}
        className={cn(
          'group absolute cursor-move',
          !exporting && active && 'ring-1 ring-[#3dbd8a] ring-offset-2 ring-offset-transparent rounded-xl',
        )}
        style={{ padding: 6 }}
      >
        {!exporting && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onDelete()
            }}
            className="absolute -top-2 -right-2 hidden h-6 w-6 items-center justify-center rounded-full text-white group-hover:flex"
            style={{
              border: '1px solid rgba(255,255,255,0.12)',
              background: 'rgba(0,0,0,0.6)',
            }}
            aria-label="Remove QR"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <QRCodeCanvas
          value={qr.content || ' '}
          size={qr.size}
          fgColor={qr.fgColor}
          bgColor={qr.bgTransparent ? 'rgba(0,0,0,0)' : '#ffffff'}
          includeMargin={false}
          level="M"
        />
      </div>
    </Draggable>
  )
}

