'use client'

import * as React from 'react'
import { Trash2, Type, Upload, Image as ImageIcon, QrCode } from 'lucide-react'

import type { CanvasState, TextBlock } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'

const FONT_FAMILIES = [
  'Georgia',
  "'Times New Roman'",
  'Arial',
  "'Courier New'",
  'Impact',
  'Verdana',
] as const

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#3dbd8a] mb-2">
      {children}
    </div>
  )
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsDataURL(file)
  })
}

export function LeftPanel(props: {
  state: CanvasState
  activeId: string | null
  activeKind: 'text' | 'photo' | 'qr' | null
  onState: (patch: Partial<CanvasState>) => void
  onAddText: () => void
  onSelectText: (id: string) => void
  onUpdateText: (id: string, patch: Partial<TextBlock>) => void
  onDeleteText: (id: string) => void
  onUploadBg: (dataUrl: string) => void
  onUploadPhoto: (dataUrl: string) => void
  onRemovePhoto: () => void
  onSelectPhoto: () => void
  onSelectQR: () => void
  onRemoveQR: () => void
  onSave: () => void
  onLoad: () => void
  onClearAll: () => void
}) {
  const {
    state,
    activeId,
    activeKind,
    onState,
    onAddText,
    onSelectText,
    onUpdateText,
    onDeleteText,
    onUploadBg,
    onUploadPhoto,
    onRemovePhoto,
    onSelectPhoto,
    onSelectQR,
    onRemoveQR,
    onSave,
    onLoad,
    onClearAll,
  } = props

  const activeText = state.textBlocks.find((t) => t.id === activeId) ?? null

  return (
    <div className="h-full w-[320px] shrink-0 bg-[#111] border-r border-[#2e2e2e]">
      <ScrollArea className="h-full">
        <div className="p-4 space-y-6">
          <div>
            <SectionHeader>Canvas</SectionHeader>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label>Aspect ratio</Label>
                <Select
                  value={state.aspectRatio}
                  onValueChange={(v) => onState({ aspectRatio: v as CanvasState['aspectRatio'] })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select ratio" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1:1">Square (600×600)</SelectItem>
                    <SelectItem value="16:9">Landscape (800×450)</SelectItem>
                    <SelectItem value="3:4">Portrait (600×800)</SelectItem>
                    <SelectItem value="1:1.4">A4 Portrait (600×840)</SelectItem>
                    <SelectItem value="5:3">Badge (700×420)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Background image</Label>
                <div className="flex items-center gap-2">
                  <Input
                    type="file"
                    accept="image/*,.jpg,.jpeg,.png,.webp,.gif,.avif"
                    onChange={async (e) => {
                      const input = e.currentTarget
                      const file = e.target.files?.[0]
                      if (!file) return
                      const dataUrl = await readFileAsDataUrl(file)
                      onUploadBg(dataUrl)
                      if (input) input.value = ''
                    }}
                  />
                  <Button variant="ghost" size="icon" aria-label="Upload background">
                    <Upload className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Overlay darkness</Label>
                  <div className="text-xs text-zinc-400 tabular-nums">{state.overlayOpacity}%</div>
                </div>
                <Slider
                  min={0}
                  max={90}
                  step={1}
                  value={[state.overlayOpacity]}
                  onValueChange={(v) => onState({ overlayOpacity: v[0] ?? 0 })}
                />
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <SectionHeader>Text blocks</SectionHeader>
            <div className="space-y-3">
              <Button variant="secondary" className="w-full" onClick={onAddText}>
                <Type className="h-4 w-4" />
                Add Text Block
              </Button>

              <div className="space-y-2">
                {state.textBlocks.length === 0 ? (
                  <div className="text-sm text-zinc-500">No text blocks yet.</div>
                ) : (
                  state.textBlocks
                    .slice()
                    .reverse()
                    .map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        className={[
                          'w-full rounded-md border px-3 py-2 text-left',
                          'bg-[#1a1a1a] border-[#2e2e2e] hover:border-white/20',
                          activeKind === 'text' && activeId === t.id ? 'border-[#3dbd8a]' : '',
                        ].join(' ')}
                        onClick={() => onSelectText(t.id)}
                      >
                        <div className="text-xs text-zinc-400 line-clamp-1">
                          {t.content.trim() ? t.content : '(empty)'}
                        </div>
                      </button>
                    ))
                )}
              </div>

              {activeText && activeKind === 'text' && (
                <div className="rounded-md border border-[#2e2e2e] bg-black/10 p-3 space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Selected text</Label>
                    <Button variant="danger" size="sm" onClick={() => onDeleteText(activeText.id)}>
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </Button>
                  </div>

                  <div className="space-y-1.5">
                    <Label>Content</Label>
                    <Textarea
                      value={activeText.content}
                      onChange={(e) => onUpdateText(activeText.id, { content: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label>Font size</Label>
                      <div className="text-xs text-zinc-400 tabular-nums">
                        {activeText.fontSize}px
                      </div>
                    </div>
                    <Slider
                      min={12}
                      max={96}
                      step={1}
                      value={[activeText.fontSize]}
                      onValueChange={(v) => onUpdateText(activeText.id, { fontSize: v[0] ?? 24 })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1.5">
                      <Label>Color</Label>
                      <Input
                        type="color"
                        value={activeText.color}
                        onChange={(e) => onUpdateText(activeText.id, { color: e.target.value })}
                        className="h-10 p-1"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Font</Label>
                      <Select
                        value={activeText.fontFamily}
                        onValueChange={(v) => onUpdateText(activeText.id, { fontFamily: v })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {FONT_FAMILIES.map((ff) => (
                            <SelectItem key={ff} value={ff}>
                              {ff.replaceAll("'", '')}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1.5">
                      <Label>Box background</Label>
                      <div className="flex h-10 items-center justify-between rounded-md border border-[#2e2e2e] bg-[#1a1a1a] px-3">
                        <div className="text-xs text-zinc-400">On / off</div>
                        <Switch
                          checked={activeText.bgEnabled}
                          onCheckedChange={(v) => {
                            const enabled = Boolean(v)
                            if (enabled && activeText.color.toLowerCase() === '#ffffff') {
                              // Common case: user enables a light background while text is still white.
                              onUpdateText(activeText.id, { bgEnabled: enabled, color: '#111111' })
                              return
                            }
                            onUpdateText(activeText.id, { bgEnabled: enabled })
                          }}
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Bg color</Label>
                      <Input
                        type="color"
                        value={activeText.bgColor}
                        onChange={(e) => onUpdateText(activeText.id, { bgColor: e.target.value })}
                        className="h-10 p-1"
                        disabled={!activeText.bgEnabled}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant={activeText.bold ? 'primary' : 'secondary'}
                      size="sm"
                      onClick={() => onUpdateText(activeText.id, { bold: !activeText.bold })}
                    >
                      Bold
                    </Button>
                    <Button
                      variant={activeText.italic ? 'primary' : 'secondary'}
                      size="sm"
                      onClick={() => onUpdateText(activeText.id, { italic: !activeText.italic })}
                    >
                      Italic
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <Separator />

          <div>
            <SectionHeader>Photo overlay</SectionHeader>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const input = e.currentTarget
                    const file = e.target.files?.[0]
                    if (!file) return
                    const dataUrl = await readFileAsDataUrl(file)
                    onUploadPhoto(dataUrl)
                    if (input) input.value = ''
                  }}
                />
                <Button variant="ghost" size="icon" aria-label="Upload photo overlay">
                  <ImageIcon className="h-4 w-4" />
                </Button>
              </div>

              {state.photo ? (
                <div className="rounded-md border border-[#2e2e2e] bg-black/10 p-3 space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Photo settings</Label>
                    <div className="flex items-center gap-2">
                      <Button variant="secondary" size="sm" onClick={onSelectPhoto}>
                        Select
                      </Button>
                      <Button variant="danger" size="sm" onClick={onRemovePhoto}>
                        Remove
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label>Size</Label>
                      <div className="text-xs text-zinc-400 tabular-nums">{state.photo.width}px</div>
                    </div>
                    <Slider
                      min={80}
                      max={400}
                      step={1}
                      value={[state.photo.width]}
                      onValueChange={(v) =>
                        onState({ photo: { ...state.photo!, width: v[0] ?? 200 } })
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label>Border radius</Label>
                      <div className="text-xs text-zinc-400 tabular-nums">
                        {state.photo.borderRadius}%
                      </div>
                    </div>
                    <Slider
                      min={0}
                      max={50}
                      step={1}
                      value={[state.photo.borderRadius]}
                      onValueChange={(v) =>
                        onState({ photo: { ...state.photo!, borderRadius: v[0] ?? 0 } })
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label>Opacity</Label>
                      <div className="text-xs text-zinc-400 tabular-nums">{state.photo.opacity}%</div>
                    </div>
                    <Slider
                      min={20}
                      max={100}
                      step={1}
                      value={[state.photo.opacity]}
                      onValueChange={(v) =>
                        onState({ photo: { ...state.photo!, opacity: v[0] ?? 100 } })
                      }
                    />
                  </div>
                </div>
              ) : (
                <div className="text-sm text-zinc-500">Upload an image to add a draggable photo.</div>
              )}
            </div>
          </div>

          <Separator />

          <div>
            <SectionHeader>QR code</SectionHeader>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label>QR content</Label>
                <Input
                  value={state.qr?.content ?? ''}
                  placeholder="URL or text"
                  onChange={(e) => {
                    const content = e.target.value
                    if (!content) {
                      onState({ qr: null })
                      return
                    }
                    onState({
                      qr: state.qr
                        ? { ...state.qr, content }
                        : {
                            content,
                            x: 40,
                            y: 40,
                            size: 140,
                            fgColor: '#111111',
                            bgTransparent: false,
                          },
                    })
                    onSelectQR()
                  }}
                />
              </div>

              {state.qr ? (
                <div className="rounded-md border border-[#2e2e2e] bg-black/10 p-3 space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>QR settings</Label>
                    <div className="flex items-center gap-2">
                      <Button variant="secondary" size="sm" onClick={onSelectQR}>
                        <QrCode className="h-4 w-4" />
                        Select
                      </Button>
                      <Button variant="danger" size="sm" onClick={onRemoveQR}>
                        Remove
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label>Size</Label>
                      <div className="text-xs text-zinc-400 tabular-nums">{state.qr.size}px</div>
                    </div>
                    <Slider
                      min={80}
                      max={300}
                      step={1}
                      value={[state.qr.size]}
                      onValueChange={(v) => onState({ qr: { ...state.qr!, size: v[0] ?? 140 } })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1.5">
                      <Label>Foreground</Label>
                      <Input
                        type="color"
                        value={state.qr.fgColor}
                        onChange={(e) => onState({ qr: { ...state.qr!, fgColor: e.target.value } })}
                        className="h-10 p-1"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Transparent bg</Label>
                      <div className="flex h-10 items-center justify-between rounded-md border border-[#2e2e2e] bg-[#1a1a1a] px-3">
                        <div className="text-xs text-zinc-400">White / transparent</div>
                        <Switch
                          checked={state.qr.bgTransparent}
                          onCheckedChange={(v) =>
                            onState({ qr: { ...state.qr!, bgTransparent: Boolean(v) } })
                          }
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-sm text-zinc-500">
                  Type content to add a draggable QR code.
                </div>
              )}
            </div>
          </div>

          <Separator />

          <div className="pt-2">
            <SectionHeader>Canvas presets</SectionHeader>
            <div className="grid grid-cols-3 gap-2">
              <Button variant="secondary" size="sm" onClick={onSave}>
                Save Layout
              </Button>
              <Button variant="secondary" size="sm" onClick={onLoad}>
                Load Layout
              </Button>
              <Button variant="danger" size="sm" onClick={onClearAll}>
                Clear All
              </Button>
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  )
}

