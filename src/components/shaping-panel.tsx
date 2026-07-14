import { Download, Languages, Play } from 'lucide-preact'
import type { LoadedFont, ShapedGlyph } from '../domain/types'

type Props = {
  loaded: LoadedFont
  text: string
  size: number
  direction: 'auto' | 'ltr' | 'rtl'
  language: string
  script: string
  features: string[]
  glyphs: ShapedGlyph[]
  onText: (value: string) => void
  onSize: (value: number) => void
  onDirection: (value: 'auto' | 'ltr' | 'rtl') => void
  onLanguage: (value: string) => void
  onScript: (value: string) => void
  onFeature: (tag: string) => void
  onShape: () => void
}

export function ShapingPanel({ loaded, text, size, direction, language, script, features, glyphs, onText, onSize, onDirection, onLanguage, onScript, onFeature, onShape }: Props) {
  const available = [...new Set(['kern', 'liga', 'clig', 'calt', ...loaded.profile.gsubFeatures, ...loaded.profile.gposFeatures])].slice(0, 18)
  const exportGlyphs = () => {
    const blob = new Blob([JSON.stringify({ text, direction, language, script, features, glyphs }, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'harfbuzz-shaping.json'
    anchor.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 0)
  }

  return (
    <section class="grid h-full min-h-0 bg-white xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div class="border-b border-[#dddce2] p-4 xl:border-b-0 xl:border-r">
        <div class="mb-3 flex items-center justify-between gap-2"><div class="flex items-center gap-2 text-sm font-semibold"><Languages size={16} /> HarfBuzz shaping</div><button class="inline-flex items-center gap-2 rounded-md bg-[#a43e59] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#b64b67]" type="button" onClick={onShape}><Play size={14} /> Shape text</button></div>
        <textarea class="h-24 w-full resize-none rounded-md border border-[#d4d2da] bg-[#fafafb] p-3 text-lg outline-none focus:border-[#b65a71]" value={text} onInput={(event) => onText(event.currentTarget.value)} style={{ fontFamily: loaded.cssFamily, fontSize: Math.min(size, 32) }} />
        <div class="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <label class="text-xs text-[#6f6d77]">Direction<select class="mt-1 w-full rounded-md border border-[#d4d2da] bg-white px-2 py-2 text-xs" value={direction} onChange={(event) => onDirection(event.currentTarget.value as typeof direction)}><option value="auto">Auto</option><option value="ltr">LTR</option><option value="rtl">RTL</option></select></label>
          <label class="text-xs text-[#6f6d77]">Language<input class="mt-1 w-full rounded-md border border-[#d4d2da] px-2 py-2 text-xs" value={language} onInput={(event) => onLanguage(event.currentTarget.value)} placeholder="en" /></label>
          <label class="text-xs text-[#6f6d77]">Script<select class="mt-1 w-full rounded-md border border-[#d4d2da] bg-white px-2 py-2 text-xs" value={script} onChange={(event) => onScript(event.currentTarget.value)}><option value="auto">Auto</option>{loaded.profile.scripts.map((tag) => <option value={tag}>{tag}</option>)}</select></label>
          <label class="text-xs text-[#6f6d77]">Preview size<input class="mt-1 w-full accent-[#a43e59]" type="range" min="18" max="96" value={size} onInput={(event) => onSize(Number(event.currentTarget.value))} /></label>
        </div>
        <div class="mt-3 flex flex-wrap gap-1">{available.map((tag) => <button class={`rounded border px-2 py-1 font-mono text-[10px] ${features.includes(tag) ? 'border-[#b85b72] bg-[#fff0f3] text-[#92364e]' : 'border-[#dddce2] text-[#6e6c77] hover:bg-[#f5f4f7]'}`} type="button" onClick={() => onFeature(tag)}>{tag}</button>)}</div>
      </div>
      <div class="thin-scrollbar min-h-56 overflow-auto">
        <div class="sticky top-0 flex items-center justify-between border-b border-[#dddce2] bg-white px-4 py-3"><span class="text-xs font-semibold">{glyphs.length} positioned glyphs</span><button class="rounded border border-[#d4d2da] p-1.5 text-[#696773] hover:bg-[#f3f2f5]" type="button" onClick={exportGlyphs} title="Export shaping JSON"><Download size={14} /></button></div>
        {glyphs.length ? <table class="w-full min-w-[620px] text-left text-xs"><thead class="bg-[#f4f3f6] text-[#6b6974]"><tr>{['Glyph','Cluster','Advance','Offset'].map((label) => <th class="border-b border-[#dddce2] px-3 py-2 font-semibold">{label}</th>)}</tr></thead><tbody>{glyphs.map((glyph) => <tr class="hover:bg-[#fff6f8]"><td class="border-b border-[#eeedf0] px-3 py-2 font-mono">{glyph.name} <span class="text-[#8a8791]">#{glyph.glyphId}</span></td><td class="border-b border-[#eeedf0] px-3 py-2 font-mono">{glyph.cluster}</td><td class="border-b border-[#eeedf0] px-3 py-2 font-mono">{glyph.xAdvance}, {glyph.yAdvance}</td><td class="border-b border-[#eeedf0] px-3 py-2 font-mono">{glyph.xOffset}, {glyph.yOffset}</td></tr>)}</tbody></table> : <div class="flex min-h-48 items-center justify-center p-8 text-sm text-[#77747f]">Shape the preview text to inspect glyph positions.</div>}
      </div>
    </section>
  )
}
