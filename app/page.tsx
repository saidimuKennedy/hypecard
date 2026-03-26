'use client'

import * as React from 'react'
import { v4 as uuidv4 } from 'uuid'

import type { CanvasState, PhotoOverlay, QROverlay, TextBlock } from '@/lib/types'
import { saveLayout, loadLayout, clearLayout } from '@/lib/storage'
import { Canvas } from '@/components/Canvas'
import { ExportButton } from '@/components/ExportButton'
import { LeftPanel } from '@/components/LeftPanel'

const PRESETS: Record<CanvasState['aspectRatio'], { w: number; h: number }> = {
  '1:1': { w: 600, h: 600 },
  '16:9': { w: 800, h: 450 },
  '3:4': { w: 600, h: 800 },
  '1:1.4': { w: 600, h: 840 },
  '5:3': { w: 700, h: 420 },
}

const DEFAULT_STATE: CanvasState = {
  aspectRatio: '1:1',
  bgImage: null,
  overlayOpacity: 35,
  textBlocks: [],
  photo: null,
  qr: null,
}

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

export default function Page() {
  const [state, setState] = React.useState<CanvasState>(DEFAULT_STATE)
  const [activeKind, setActiveKind] = React.useState<'text' | 'photo' | 'qr' | null>(null)
  const [activeId, setActiveId] = React.useState<string | null>(null)
  const [exporting, setExporting] = React.useState(false)

  const canvasRef = React.useRef<HTMLDivElement | null>(null)

  const preset = PRESETS[state.aspectRatio]

  const setPatch = (patch: Partial<CanvasState>) => setState((s) => ({ ...s, ...patch }))

  const bringTextToFront = (id: string) => {
    setState((s) => {
      const idx = s.textBlocks.findIndex((t) => t.id === id)
      if (idx === -1) return s
      const next = s.textBlocks.slice()
      const [item] = next.splice(idx, 1)
      next.push(item)
      return { ...s, textBlocks: next }
    })
  }

  const selectText = (id: string) => {
    setActiveKind('text')
    setActiveId(id)
    bringTextToFront(id)
  }

  const addText = () => {
    const id = uuidv4()
    const blockW = 320
    const blockH = 80
    const x = Math.round((preset.w - blockW) / 2)
    const y = Math.round((preset.h - blockH) / 2)
    const block: TextBlock = {
      id,
      content: 'Your text',
      x,
      y,
      width: 320,
      height: 56,
      fontSize: 36,
      color: '#ffffff',
      bgEnabled: false,
      bgColor: '#000000',
      bold: false,
      italic: false,
      fontFamily: 'Georgia',
    }
    setState((s) => ({ ...s, textBlocks: [...s.textBlocks, block] }))
    setActiveKind('text')
    setActiveId(id)
  }

  const updateText = (id: string, patch: Partial<TextBlock>) => {
    setState((s) => ({
      ...s,
      textBlocks: s.textBlocks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }))
  }

  const moveText = (id: string, x: number, y: number) => updateText(id, { x, y })

  const deleteText = (id: string) => {
    setState((s) => ({ ...s, textBlocks: s.textBlocks.filter((t) => t.id !== id) }))
    if (activeKind === 'text' && activeId === id) {
      setActiveId(null)
      setActiveKind(null)
    }
  }

  const uploadBg = (dataUrl: string) => setPatch({ bgImage: dataUrl })

  const uploadPhoto = async (dataUrl: string) => {
    const p: PhotoOverlay = {
      src: dataUrl,
      x: randInt(20, Math.max(20, preset.w - 220)),
      y: randInt(20, Math.max(20, preset.h - 220)),
      width: 220,
      borderRadius: 0,
      opacity: 100,
    }
    setPatch({ photo: p })
    setActiveKind('photo')
    setActiveId('photo')
  }

  const selectPhoto = () => {
    if (!state.photo) return
    setActiveKind('photo')
    setActiveId('photo')
  }

  const movePhoto = (x: number, y: number) => {
    setState((s) => (s.photo ? { ...s, photo: { ...s.photo, x, y } } : s))
  }

  const removePhoto = () => {
    setPatch({ photo: null })
    if (activeKind === 'photo') {
      setActiveKind(null)
      setActiveId(null)
    }
  }

  const selectQR = () => {
    if (!state.qr) return
    setActiveKind('qr')
    setActiveId('qr')
  }

  const moveQR = (x: number, y: number) => {
    setState((s) => (s.qr ? { ...s, qr: { ...s.qr, x, y } } : s))
  }

  const removeQR = () => {
    setPatch({ qr: null })
    if (activeKind === 'qr') {
      setActiveKind(null)
      setActiveId(null)
    }
  }

  const save = () => {
    try {
      saveLayout(state)
    } catch {
      window.alert(
        'Save failed: this layout is too large for localStorage (usually due to large uploaded images). Try smaller/compressed images, or remove images before saving.',
      )
    }
  }
  const load = () => {
    const loaded = loadLayout()
    if (!loaded) return
    setState(loaded)
    setActiveKind(null)
    setActiveId(null)
  }

  const clearAll = () => {
    clearLayout()
    setState(DEFAULT_STATE)
    setActiveKind(null)
    setActiveId(null)
  }

  return (
    <div className="h-dvh w-dvw bg-[#0a0a0a] overflow-hidden">
      <div className="flex h-full w-full">
        <LeftPanel
          state={state}
          activeId={activeId}
          activeKind={activeKind}
          onState={setPatch}
          onAddText={addText}
          onSelectText={selectText}
          onUpdateText={updateText}
          onDeleteText={deleteText}
          onUploadBg={uploadBg}
          onUploadPhoto={uploadPhoto}
          onRemovePhoto={removePhoto}
          onSelectPhoto={selectPhoto}
          onSelectQR={() => {
            setActiveKind('qr')
            setActiveId('qr')
          }}
          onRemoveQR={removeQR}
          onSave={save}
          onLoad={load}
          onClearAll={clearAll}
        />

        <div className="flex flex-1 min-w-0 min-h-0 flex-col bg-[#1a1a1a] overflow-hidden">
          <div className="flex flex-1 min-h-0 items-start justify-center p-6 overflow-auto">
            <Canvas
              state={state}
              activeId={activeId}
              activeKind={activeKind}
              exporting={exporting}
              canvasRef={canvasRef}
              onSelectText={selectText}
              onDeleteText={deleteText}
              onChangeText={updateText}
              onMoveText={moveText}
              onSelectPhoto={selectPhoto}
              onRemovePhoto={removePhoto}
              onMovePhoto={movePhoto}
              onSelectQR={selectQR}
              onRemoveQR={removeQR}
              onMoveQR={moveQR}
            />
          </div>

          <div className="p-4 border-t border-[#2e2e2e]">
            <ExportButton canvasRef={canvasRef} onExportingChange={setExporting} />
          </div>
        </div>
      </div>
    </div>
  )
}

