export interface TextBlock {
  id: string
  content: string
  x: number
  y: number
  width: number
  height: number
  fontSize: number
  color: string
  bgEnabled: boolean
  bgColor: string
  bold: boolean
  italic: boolean
  fontFamily: string
}

export interface PhotoOverlay {
  src: string // base64 data URL
  x: number
  y: number
  width: number
  borderRadius: number
  opacity: number
}

export interface QROverlay {
  content: string
  x: number
  y: number
  size: number
  fgColor: string
  bgTransparent: boolean
}

export interface CanvasState {
  aspectRatio: '1:1' | '16:9' | '3:4' | '1:1.4' | '5:3'
  bgImage: string | null // base64
  overlayOpacity: number
  textBlocks: TextBlock[]
  photo: PhotoOverlay | null
  qr: QROverlay | null
}
