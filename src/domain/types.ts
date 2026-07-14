import type { Face, Font as HarfBuzzFont } from 'harfbuzzjs'
import type { Font as OpenTypeFont } from 'opentype.js'

export type GlyphRecord = {
  codePoint: number
  character: string
  glyphId: number
  name: string
  advance: number
}

export type CoverageGroup = {
  name: string
  count: number
  color: string
}

export type FontProfile = {
  fileName: string
  fileSize: number
  family: string
  style: string
  version: string
  unitsPerEm: number
  ascender: number
  descender: number
  glyphCount: number
  unicodeCount: number
  axes: Record<string, { min: number; default: number; max: number }>
  scripts: string[]
  gsubFeatures: string[]
  gposFeatures: string[]
  tableTags: string[]
  coverage: CoverageGroup[]
}

export type LoadedFont = {
  profile: FontProfile
  buffer: ArrayBuffer
  face: Face
  harfbuzzFont: HarfBuzzFont
  opentypeFont: OpenTypeFont
  glyphs: GlyphRecord[]
  cssFamily: string
}

export type ShapedGlyph = {
  glyphId: number
  name: string
  cluster: number
  xAdvance: number
  yAdvance: number
  xOffset: number
  yOffset: number
}
