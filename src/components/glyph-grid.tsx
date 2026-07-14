import { useEffect, useState } from 'preact/hooks'
import { ChevronsDown, Search } from 'lucide-preact'
import type { GlyphRecord } from '../domain/types'

type Props = {
  glyphs: GlyphRecord[]
  cssFamily: string
  search: string
  selected: number | null
  onSearch: (value: string) => void
  onSelect: (glyph: GlyphRecord) => void
}

export function GlyphGrid({ glyphs, cssFamily, search, selected, onSearch, onSelect }: Props) {
  const [limit, setLimit] = useState(320)

  useEffect(() => setLimit(320), [glyphs, search])

  const renderedGlyphs = glyphs.slice(0, limit)
  const remaining = glyphs.length - renderedGlyphs.length

  return (
    <section class="flex h-full min-h-0 flex-col bg-white">
      <div class="flex flex-col gap-2 border-b border-[#dddce2] p-3 sm:flex-row sm:items-center sm:justify-between">
        <label class="flex min-w-0 flex-1 items-center gap-2 rounded-md border border-[#d4d2da] bg-[#f9f9fa] px-3 py-2 text-sm text-[#676570] sm:max-w-sm"><Search size={15} /><input class="min-w-0 flex-1 border-0 bg-transparent outline-none" value={search} onInput={(event) => onSearch(event.currentTarget.value)} placeholder="Character, glyph, or U+ code" /></label>
        <span class="text-xs text-[#74727d]">{renderedGlyphs.length} of {glyphs.length} mappings rendered</span>
      </div>
      <div class="thin-scrollbar grid min-h-0 flex-1 grid-cols-[repeat(auto-fill,minmax(76px,1fr))] content-start gap-1 overflow-y-auto p-2">
        {renderedGlyphs.map((glyph) => <button class={`flex aspect-square min-h-20 flex-col items-center justify-center overflow-hidden rounded-md border ${selected === glyph.glyphId ? 'border-[#ad4961] bg-[#fff0f3] shadow-sm' : 'border-[#e1e0e5] bg-white hover:border-[#c8a1aa] hover:bg-[#fff8f9]'}`} type="button" onClick={() => onSelect(glyph)} title={`${glyph.name} · U+${glyph.codePoint.toString(16).toUpperCase().padStart(4, '0')}`}><span class="text-3xl text-[#272630]" style={{ fontFamily: cssFamily }}>{glyph.character}</span><span class="mt-1 max-w-full truncate px-1 font-mono text-[9px] text-[#74727d]">U+{glyph.codePoint.toString(16).toUpperCase().padStart(4, '0')}</span></button>)}
        {remaining > 0 ? <button class="col-[1/-1] inline-flex h-12 items-center justify-center gap-2 rounded-md border border-[#d7d5dc] bg-[#f7f6f8] text-xs font-semibold text-[#696672] hover:bg-[#efedf1]" type="button" onClick={() => setLimit((current) => current + 320)}><ChevronsDown size={15} /> Load more · {remaining.toLocaleString()} remaining</button> : null}
      </div>
    </section>
  )
}
