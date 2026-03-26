'use client'

import * as React from 'react'
import Draggable, { type DraggableData, type DraggableEvent } from 'react-draggable'
import TextareaAutosize from 'react-textarea-autosize'
import { X } from 'lucide-react'

import type { TextBlock } from '@/lib/types'
import { cn } from '@/lib/utils'

export function DraggableText(props: {
  block: TextBlock
  boundsSelector: string
  active: boolean
  exporting: boolean
  onSelect: () => void
  onDelete: () => void
  onChange: (patch: Partial<TextBlock>) => void
  onMove: (x: number, y: number) => void
}) {
  const { block, boundsSelector, active, exporting, onSelect, onDelete, onChange, onMove } = props
  const nodeRef = React.useRef<HTMLDivElement>(null)
  const [resizing, setResizing] = React.useState(false)

  const handleStop = (_e: DraggableEvent, data: DraggableData) => {
    onMove(data.x, data.y)
  }

  const startResizeWidth = (e: React.PointerEvent<HTMLDivElement>) => {
    if (exporting) return
    e.preventDefault()
    e.stopPropagation()
    const startX = e.clientX
    const startW = block.width
    const target = e.currentTarget
    target.setPointerCapture(e.pointerId)
    setResizing(true)

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX
      const nextW = Math.max(140, Math.min(900, Math.round(startW + dx)))
      onChange({ width: nextW })
    }
    const onUp = (ev: PointerEvent) => {
      try { target.releasePointerCapture(ev.pointerId) } catch {}
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      setResizing(false)
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  const startResizeHeight = (e: React.PointerEvent<HTMLDivElement>) => {
    if (exporting) return
    e.preventDefault()
    e.stopPropagation()
    const startY = e.clientY
    const startH = block.height
    const target = e.currentTarget
    target.setPointerCapture(e.pointerId)
    setResizing(true)

    const onMove = (ev: PointerEvent) => {
      const nextH = Math.max(24, Math.min(1200, Math.round(startH + (ev.clientY - startY))))
      onChange({ height: nextH })
    }
    const onUp = (ev: PointerEvent) => {
      try { target.releasePointerCapture(ev.pointerId) } catch {}
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      setResizing(false)
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  return (
    <Draggable
      nodeRef={nodeRef}
      bounds={boundsSelector}
      position={{ x: block.x, y: block.y }}
      onStart={onSelect}
      onMouseDown={onSelect}
      onStop={handleStop}
      cancel="textarea, input, button, select, option, .hc-resize-handle"
      disabled={resizing}
    >
      <div
        ref={nodeRef}
        className={cn(
          'group absolute cursor-move',
          !exporting && active && 'ring-1 ring-[#3dbd8a] ring-offset-2 ring-offset-transparent rounded-md',
        )}
        style={{
          fontSize: `${block.fontSize}px`,
          color: block.color,
          fontWeight: block.bold ? 700 : 400,
          fontStyle: block.italic ? 'italic' : 'normal',
          fontFamily: block.fontFamily,
          width: block.width,
          // height is driven by the textarea when auto-sizing;
          // only enforce a fixed height if the user manually resized via the handle
          minHeight: 24,
          padding: 8,
          borderRadius: 10,
          background: block.bgEnabled ? block.bgColor : 'transparent',
          lineHeight: 1.15,
          overflow: 'visible',
        }}
      >
        {!exporting && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onDelete()
            }}
            className="absolute -top-3 -right-3 hidden h-6 w-6 items-center justify-center rounded-full text-white group-hover:flex z-50"
            style={{
              border: '1px solid rgba(255,255,255,0.25)',
              background: 'rgba(20,20,20,0.9)',
              boxShadow: '0 1px 4px rgba(0,0,0,0.5)',
            }}
            aria-label="Delete text block"
          >
            <X className="h-3 w-3" />
          </button>
        )}

        {exporting ? (
          // html2canvas cannot render <textarea> reliably — use a plain div for export
          <div
            style={{
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              color: block.color,
              lineHeight: 1.15,
              fontSize: `${block.fontSize}px`,
              fontFamily: block.fontFamily,
              fontWeight: block.bold ? 700 : 400,
              fontStyle: block.italic ? 'italic' : 'normal',
              width: '100%',
            }}
          >
            {block.content}
          </div>
        ) : (
          <TextareaAutosize
            value={block.content}
            onChange={(e) => onChange({ content: e.target.value })}
            minRows={1}
            onHeightChange={(h) => onChange({ height: h + 16 })}
            className="w-full bg-transparent outline-none pointer-events-auto"
            spellCheck={false}
            style={{
              resize: 'none',
              color: block.color,
              display: 'block',
              lineHeight: 1.15,
              fontSize: `${block.fontSize}px`,
              fontFamily: block.fontFamily,
              fontWeight: block.bold ? 700 : 400,
              fontStyle: block.italic ? 'italic' : 'normal',
            }}
          />
        )}

        {!exporting && (
          <div
            className="hc-resize-handle absolute top-0 right-0 h-full w-3 opacity-0 group-hover:opacity-100"
            style={{ cursor: 'ew-resize' }}
            onPointerDown={startResizeWidth}
            aria-label="Resize width"
            role="separator"
          >
            <div
              className="absolute right-1 top-1/2 -translate-y-1/2 h-10 w-[2px]"
              style={{ background: 'rgba(255,255,255,0.25)', borderRadius: 999 }}
            />
          </div>
        )}

        {!exporting && (
          <div
            className="hc-resize-handle absolute bottom-0 left-0 h-3 w-full opacity-0 group-hover:opacity-100"
            style={{ cursor: 'ns-resize' }}
            onPointerDown={startResizeHeight}
            aria-label="Resize height"
            role="separator"
          >
            <div
              className="absolute bottom-1 left-1/2 -translate-x-1/2 w-10 h-[2px]"
              style={{ background: 'rgba(255,255,255,0.25)', borderRadius: 999 }}
            />
          </div>
        )}
      </div>
    </Draggable>
  )
}
