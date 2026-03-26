'use client'

import * as React from 'react'
import Draggable, { type DraggableData, type DraggableEvent } from 'react-draggable'
import { X } from 'lucide-react'

import type { PhotoOverlay } from '@/lib/types'
import { cn } from '@/lib/utils'

export function DraggablePhoto(props: {
  photo: PhotoOverlay
  boundsSelector: string
  active: boolean
  exporting: boolean
  onSelect: () => void
  onDelete: () => void
  onMove: (x: number, y: number) => void
}) {
  const { photo, boundsSelector, active, exporting, onSelect, onDelete, onMove } = props
  const nodeRef = React.useRef<HTMLDivElement>(null)

  const handleStop = (_e: DraggableEvent, data: DraggableData) => {
    onMove(data.x, data.y)
  }

  return (
    <Draggable
      nodeRef={nodeRef}
      bounds={boundsSelector}
      position={{ x: photo.x, y: photo.y }}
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
        style={{ padding: 4 }}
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
            aria-label="Remove photo"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <img
          src={photo.src}
          alt="Photo overlay"
          className="block select-none"
          draggable={false}
          style={{
            width: photo.width,
            height: 'auto',
            borderRadius: `${photo.borderRadius}%`,
            opacity: photo.opacity / 100,
          }}
        />
      </div>
    </Draggable>
  )
}

