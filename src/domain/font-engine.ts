import * as hb from 'harfbuzzjs'
import * as opentype from 'opentype.js'
import type { CoverageGroup, LoadedFont, ShapedGlyph } from './types'

const coverageRanges = [
  { name: 'Basic Latin', start: 0x0000, end: 0x007f, color: '#b34460' },
  { name: 'Latin Extended', start: 0x0080, end: 0x024f, color: '#d47848' },
  { name: 'Greek', start: 0x0370, end: 0x03ff, color: '#387e93' },
  { name: 'Cyrillic', start: 0x0400, end: 0x052f, color: '#3b8f75' },
  { name: 'Hebrew', start: 0x0590, end: 0x05ff, color: '#8a66a3' },
  { name: 'Arabic', start: 0x0600, end: 0x06ff, color: '#b18b37' },
  { name: 'Symbols', start: 0x2000, end: 0x2bff, color: '#5f748f' },
  { name: 'CJK', start: 0x3400, end: 0x9fff, color: '#8a5d54' },
]

const coverageFor = (unicodes: number[]): CoverageGroup[] => {
  const groups = coverageRanges.map((range) => ({ name: range.name, count: unicodes.filter((codePoint) => codePoint >= range.start && codePoint <= range.end).length, color: range.color })).filter((group) => group.count > 0)
  const counted = groups.reduce((sum, group) => sum + group.count, 0)
  if (counted < unicodes.length) groups.push({ name: 'Other', count: unicodes.length - counted, color: '#70717a' })
  return groups
}

const fontName = (font: opentype.Font, key: string, fallback: string) => {
  try {
    return font.getEnglishName(key) || fallback
  } catch {
    return fallback
  }
}

export async function inspectFont(buffer: ArrayBuffer, fileName: string): Promise<LoadedFont> {
  const openTypeFont = opentype.parse(buffer.slice(0))
  const blob = new hb.Blob(buffer.slice(0))
  const face = new hb.Face(blob, 0)
  const harfbuzzFont = new hb.Font(face)
  harfbuzzFont.setScale(face.upem, face.upem)
  const unicodes = Array.from(face.collectUnicodes())
  const glyphs = unicodes.map((codePoint) => {
    const glyphId = harfbuzzFont.nominalGlyph(codePoint) ?? 0
    return { codePoint, character: String.fromCodePoint(codePoint), glyphId, name: openTypeFont.glyphIndexToName(glyphId) || `gid${glyphId}`, advance: harfbuzzFont.glyphHAdvance(glyphId) }
  })
  const cssFamily = `InspectorFont-${crypto.randomUUID()}`
  const fontFace = new FontFace(cssFamily, buffer.slice(0))
  await fontFace.load()
  document.fonts.add(fontFace)

  return {
    buffer,
    face,
    harfbuzzFont,
    opentypeFont: openTypeFont,
    cssFamily,
    glyphs,
    profile: {
      fileName,
      fileSize: buffer.byteLength,
      family: fontName(openTypeFont, 'fontFamily', 'Unnamed font'),
      style: fontName(openTypeFont, 'fontSubfamily', 'Regular'),
      version: fontName(openTypeFont, 'version', 'Unknown'),
      unitsPerEm: face.upem,
      ascender: openTypeFont.ascender,
      descender: openTypeFont.descender,
      glyphCount: openTypeFont.numGlyphs || openTypeFont.glyphs.length,
      unicodeCount: unicodes.length,
      axes: face.getAxisInfos(),
      scripts: [...new Set([...face.getTableScriptTags('GSUB'), ...face.getTableScriptTags('GPOS')])],
      gsubFeatures: face.getTableFeatureTags('GSUB'),
      gposFeatures: face.getTableFeatureTags('GPOS'),
      tableTags: Object.keys(openTypeFont.tables).sort(),
      coverage: coverageFor(unicodes),
    },
  }
}

export function shapeText(loaded: LoadedFont, text: string, direction: 'auto' | 'ltr' | 'rtl', language: string, script: string, featureTags: string[]) {
  const buffer = new hb.Buffer()
  buffer.addText(text)
  if (direction === 'ltr') buffer.setDirection(hb.Direction.LTR)
  if (direction === 'rtl') buffer.setDirection(hb.Direction.RTL)
  if (language.trim()) buffer.setLanguage(language.trim())
  if (script.trim() && script !== 'auto') buffer.setScript(script.trim())
  buffer.guessSegmentProperties()
  const features = featureTags.map((tag) => hb.Feature.fromString(tag)).filter((feature): feature is hb.Feature => Boolean(feature))
  hb.shape(loaded.harfbuzzFont, buffer, features)
  const glyphs: ShapedGlyph[] = buffer.getGlyphInfosAndPositions().map((glyph) => ({
    glyphId: glyph.codepoint,
    name: loaded.opentypeFont.glyphIndexToName(glyph.codepoint) || `gid${glyph.codepoint}`,
    cluster: glyph.cluster,
    xAdvance: glyph.xAdvance ?? 0,
    yAdvance: glyph.yAdvance ?? 0,
    xOffset: glyph.xOffset ?? 0,
    yOffset: glyph.yOffset ?? 0,
  }))
  return glyphs
}

export function glyphPath(loaded: LoadedFont, glyphId: number) {
  const glyph = loaded.opentypeFont.glyphs.get(glyphId)
  return glyph.getPath(40, 810, 720).toPathData(2)
}

export function applyVariations(loaded: LoadedFont, values: Record<string, number>) {
  const variations = Object.entries(values).map(([tag, value]) => hb.Variation.fromString(`${tag}=${value}`)).filter((variation): variation is hb.Variation => Boolean(variation))
  loaded.harfbuzzFont.setVariations(variations)
}
