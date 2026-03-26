'use client'

import * as React from 'react'

import type { CanvasState } from '@/lib/types'
import { cn } from '@/lib/utils'
import { DraggablePhoto } from '@/components/DraggablePhoto'
import { DraggableQR } from '@/components/DraggableQR'
import { DraggableText } from '@/components/DraggableText'

const PRESETS: Record<CanvasState['aspectRatio'], { w: number; h: number; label: string }> = {
  '1:1': { w: 600, h: 600, label: 'Square 1:1' },
  '16:9': { w: 800, h: 450, label: 'Landscape 16:9' },
  '3:4': { w: 600, h: 800, label: 'Portrait 3:4' },
  '1:1.4': { w: 600, h: 840, label: 'A4 Portrait 1:1.4' },
  '5:3': { w: 700, h: 420, label: 'Badge 5:3' },
}

export function Canvas(props: {
  state: CanvasState
  activeId: string | null
  activeKind: 'text' | 'photo' | 'qr' | null
  exporting: boolean
  canvasRef: React.RefObject<HTMLDivElement | null>
  onSelectText: (id: string) => void
  onDeleteText: (id: string) => void
  onChangeText: (id: string, patch: Partial<CanvasState['textBlocks'][number]>) => void
  onMoveText: (id: string, x: number, y: number) => void
  onSelectPhoto: () => void
  onRemovePhoto: () => void
  onMovePhoto: (x: number, y: number) => void
  onSelectQR: () => void
  onRemoveQR: () => void
  onMoveQR: (x: number, y: number) => void
}) {
  const {
    state,
    activeId,
    activeKind,
    exporting,
    canvasRef,
    onSelectText,
    onDeleteText,
    onChangeText,
    onMoveText,
    onSelectPhoto,
    onRemovePhoto,
    onMovePhoto,
    onSelectQR,
    onRemoveQR,
    onMoveQR,
  } = props

  const preset = PRESETS[state.aspectRatio]
  const boundsSelector = '#hypecard-canvas'

  const photoNode =
    state.photo &&
    (activeKind === 'photo' ? (
      <DraggablePhoto
        key="photo-active"
        photo={state.photo}
        boundsSelector={boundsSelector}
        active
        exporting={exporting}
        onSelect={onSelectPhoto}
        onDelete={onRemovePhoto}
        onMove={onMovePhoto}
      />
    ) : (
      <DraggablePhoto
        key="photo"
        photo={state.photo}
        boundsSelector={boundsSelector}
        active={false}
        exporting={exporting}
        onSelect={onSelectPhoto}
        onDelete={onRemovePhoto}
        onMove={onMovePhoto}
      />
    ))

  const qrNode =
    state.qr &&
    (activeKind === 'qr' ? (
      <DraggableQR
        key="qr-active"
        qr={state.qr}
        boundsSelector={boundsSelector}
        active
        exporting={exporting}
        onSelect={onSelectQR}
        onDelete={onRemoveQR}
        onMove={onMoveQR}
      />
    ) : (
      <DraggableQR
        key="qr"
        qr={state.qr}
        boundsSelector={boundsSelector}
        active={false}
        exporting={exporting}
        onSelect={onSelectQR}
        onDelete={onRemoveQR}
        onMove={onMoveQR}
      />
    ))

  return (
    <div
      ref={canvasRef as React.RefObject<HTMLDivElement>}
      id="hypecard-canvas"
      className={cn(
        'relative overflow-hidden rounded-xl shadow-[0_8px_40px_rgba(0,0,0,0.6)] bg-black',
      )}
      style={{ width: preset.w, height: preset.h }}
    >
      {state.bgImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={state.bgImage}
          alt="Background"
          className="absolute inset-0 h-full w-full object-cover select-none"
          draggable={false}
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(135deg, rgb(24,24,27) 0%, rgb(39,39,42) 100%)',
          }}
        />
      )}

      <div
        className="absolute inset-0 bg-black pointer-events-none"
        style={{ opacity: state.overlayOpacity / 100 }}
      />

      {state.textBlocks.map((block) => (
        <DraggableText
          key={block.id}
          block={block}
          boundsSelector={boundsSelector}
          active={activeKind === 'text' && activeId === block.id}
          exporting={exporting}
          onSelect={() => onSelectText(block.id)}
          onDelete={() => onDeleteText(block.id)}
          onChange={(patch) => onChangeText(block.id, patch)}
          onMove={(x, y) => onMoveText(block.id, x, y)}
        />
      ))}

      {activeKind !== 'photo' && photoNode}
      {activeKind !== 'qr' && qrNode}
      {activeKind === 'photo' && photoNode}
      {activeKind === 'qr' && qrNode}
    </div>
  )
}

