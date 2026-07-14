import { useEffect, useMemo, useState } from 'preact/hooks'
import { get, set } from 'idb-keyval'
import { versionString } from 'harfbuzzjs'
import { Braces, Check, Copy, FileType2, Gauge, Grid3X3, Languages, Loader2, Ruler, TableProperties, Upload } from 'lucide-preact'
import { GlyphGrid } from './components/glyph-grid'
import { ShapingPanel } from './components/shaping-panel'
import { applyVariations, glyphPath, inspectFont, shapeText } from './domain/font-engine'
import type { GlyphRecord, LoadedFont, ShapedGlyph } from './domain/types'

type View = 'glyphs' | 'shaping' | 'tables'
const formatBytes = (size: number) => size < 1024 * 1024 ? `${(size / 1024).toFixed(1)} KiB` : `${(size / 1024 / 1024).toFixed(2)} MiB`
const errorMessage = (error: unknown) => error instanceof Error ? error.message : typeof error === 'string' ? error : 'Font inspection failed.'

export function App() {
  const [loaded, setLoaded] = useState<LoadedFont | null>(null)
  const [busy, setBusy] = useState(true)
  const [status, setStatus] = useState('Loading bundled OpenType sample')
  const [view, setView] = useState<View>('glyphs')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<GlyphRecord | null>(null)
  const [previewText, setPreviewText] = useState('Hamburgefontsiv AVATAR office ffi 0123')
  const [previewSize, setPreviewSize] = useState(48)
  const [direction, setDirection] = useState<'auto' | 'ltr' | 'rtl'>('auto')
  const [language, setLanguage] = useState('en')
  const [script, setScript] = useState('auto')
  const [features, setFeatures] = useState(['kern', 'liga'])
  const [shapedGlyphs, setShapedGlyphs] = useState<ShapedGlyph[]>([])
  const [axisValues, setAxisValues] = useState<Record<string, number>>({})
  const [copied, setCopied] = useState(false)

  const loadFont = async (buffer: ArrayBuffer, fileName: string) => {
    setBusy(true)
    setStatus('Parsing OpenType tables and initializing HarfBuzz')
    try {
      const next = await inspectFont(buffer, fileName)
      setLoaded(next)
      setSelected(next.glyphs.find((glyph) => glyph.character === 'A') ?? next.glyphs[0] ?? null)
      setAxisValues(Object.fromEntries(Object.entries(next.profile.axes).map(([tag, axis]) => [tag, axis.default])))
      setShapedGlyphs([])
      setStatus(`${next.profile.family} ${next.profile.style} ready · HarfBuzz ${versionString()}`)
    } catch (error) {
      setStatus(errorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  const loadSample = async () => {
    setBusy(true)
    try {
      const response = await fetch('/sample-font.ttf')
      if (!response.ok) throw new Error(`Sample request failed with HTTP ${response.status}`)
      await loadFont(await response.arrayBuffer(), 'sample-font.ttf')
    } catch (error) {
      setStatus(errorMessage(error))
      setBusy(false)
    }
  }

  useEffect(() => {
    void loadSample()
    void get<string>('font-preview-text').then((value) => value && setPreviewText(value))
  }, [])

  const visibleGlyphs = useMemo(() => {
    if (!loaded) return []
    const needle = search.trim().toLowerCase()
    if (!needle) return loaded.glyphs
    return loaded.glyphs.filter((glyph) => glyph.character.toLowerCase().includes(needle) || glyph.name.toLowerCase().includes(needle) || `u+${glyph.codePoint.toString(16).padStart(4, '0')}`.includes(needle))
  }, [loaded, search])

  const runShaping = () => {
    if (!loaded) return
    try {
      setShapedGlyphs(shapeText(loaded, previewText, direction, language, script, features))
      setStatus(`${previewText.length} characters shaped with ${features.length} OpenType features`)
      void set('font-preview-text', previewText)
    } catch (error) {
      setStatus(errorMessage(error))
    }
  }

  const updateAxis = (tag: string, value: number) => {
    if (!loaded) return
    const next = { ...axisValues, [tag]: value }
    setAxisValues(next)
    applyVariations(loaded, next)
    setShapedGlyphs([])
  }

  const copyCss = async () => {
    if (!loaded) return
    const settings = Object.entries(axisValues).map(([tag, value]) => `'${tag}' ${value}`).join(', ')
    await navigator.clipboard.writeText(`font-family: '${loaded.profile.family}', sans-serif;\nfont-variation-settings: ${settings || 'normal'};`)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1200)
  }

  const totalCoverage = loaded?.profile.coverage.reduce((sum, item) => sum + item.count, 0) ?? 0
  const selectedPath = loaded && selected ? glyphPath(loaded, selected.glyphId) : ''
  const variationCss = Object.entries(axisValues).map(([tag, value]) => `'${tag}' ${value}`).join(', ')

  return (
    <main class="min-h-screen bg-[#f0f1f3] text-[#292832]">
      <header class="border-b border-[#3f3b48] bg-[#2b2933] text-white">
        <div class="mx-auto flex w-full max-w-[1600px] flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div class="flex items-center gap-3"><div class="flex h-11 w-11 items-center justify-center rounded-md bg-[#e1a33d] text-[#2b2933]"><FileType2 size={23} /></div><div><p class="text-xs font-semibold text-[#d9b5c0]">OPENTYPE SHAPING LAB</p><h1 class="text-xl font-semibold sm:text-2xl">Preact WASM Font Inspector</h1></div></div>
          <div class="flex flex-wrap items-center gap-2">
            <span class="inline-flex items-center gap-2 rounded-md border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-[#e5e1e8]">{busy ? <Loader2 class="animate-spin" size={14} /> : <span class="h-2 w-2 rounded-full bg-[#6dc696]" />} HarfBuzz {versionString()}</span>
            <label class={`inline-flex items-center gap-2 rounded-md border border-white/20 px-3 py-2 text-sm font-semibold hover:bg-white/10 ${busy ? 'pointer-events-none opacity-60' : 'cursor-pointer'}`}><Upload size={16} /> Open font<input class="sr-only" type="file" accept=".ttf,.otf,.woff,font/ttf,font/otf,font/woff" disabled={busy} onClick={(event) => { event.currentTarget.value = '' }} onChange={(event) => { const file = event.currentTarget.files?.[0]; if (file) void file.arrayBuffer().then((buffer) => loadFont(buffer, file.name)) }} /></label>
            <button class="inline-flex items-center gap-2 rounded-md bg-[#a43e59] px-3 py-2 text-sm font-semibold text-white hover:bg-[#b84d68]" type="button" disabled={busy} onClick={() => void loadSample()}><FileType2 size={16} /> Load sample</button>
            <button class="inline-flex items-center gap-2 rounded-md border border-white/20 px-3 py-2 text-sm font-semibold hover:bg-white/10" type="button" disabled={!loaded} onClick={() => void copyCss()}>{copied ? <Check size={16} /> : <Copy size={16} />} CSS</button>
          </div>
        </div>
      </header>

      <section class="mx-auto w-full max-w-[1600px] space-y-3 px-3 py-3 sm:px-5 lg:px-6">
        <div class="grid grid-cols-2 gap-2 lg:grid-cols-5">
          {[
            { label: 'Font', value: loaded?.profile.family ?? 'Loading', detail: loaded?.profile.style ?? 'OpenType', icon: FileType2, color: 'bg-[#a43e59]' },
            { label: 'Glyphs', value: (loaded?.profile.glyphCount ?? 0).toLocaleString(), detail: `${(loaded?.profile.unicodeCount ?? 0).toLocaleString()} Unicode mappings`, icon: Grid3X3, color: 'bg-[#3d8194]' },
            { label: 'Units per em', value: (loaded?.profile.unitsPerEm ?? 0).toLocaleString(), detail: `${loaded?.profile.ascender ?? 0} / ${loaded?.profile.descender ?? 0}`, icon: Ruler, color: 'bg-[#e1a33d]' },
            { label: 'Layout features', value: `${(loaded?.profile.gsubFeatures.length ?? 0) + (loaded?.profile.gposFeatures.length ?? 0)}`, detail: `${loaded?.profile.scripts.length ?? 0} scripts`, icon: Languages, color: 'bg-[#5476a2]' },
            { label: 'File size', value: formatBytes(loaded?.profile.fileSize ?? 0), detail: loaded?.profile.version ?? 'Unknown version', icon: Gauge, color: 'bg-[#6c8c59]' },
          ].map((item) => <div class="overflow-hidden rounded-md border border-[#d8d7dd] bg-white shadow-sm"><div class={`h-1 ${item.color}`} /><div class="flex items-start justify-between gap-2 p-3"><div class="min-w-0"><p class="text-xs text-[#74727c]">{item.label}</p><p class="mt-1 truncate text-base font-semibold" title={item.value}>{item.value}</p><p class="mt-1 truncate text-xs text-[#85828c]">{item.detail}</p></div><item.icon size={18} class="shrink-0 text-[#5e5b67]" /></div></div>)}
        </div>

        <section class="overflow-hidden rounded-md border border-[#d1d0d7] bg-white shadow-sm xl:grid xl:h-[calc(100vh-12rem)] xl:min-h-[730px] xl:grid-cols-[280px_minmax(0,1fr)_300px]">
          <aside class="border-r border-[#dddce2] bg-[#f8f8f9]">
            <div class="border-b border-[#dddce2] p-4"><h2 class="text-sm font-semibold">Font profile</h2><p class="mt-1 truncate text-xs text-[#77747f]">{loaded?.profile.fileName ?? 'Loading sample font'}</p></div>
            {loaded ? <div class="thin-scrollbar max-h-[720px] space-y-5 overflow-y-auto p-4"><div><p class="mb-2 text-xs font-semibold text-[#615f69]">Unicode coverage</p><div class="flex h-3 overflow-hidden rounded-full bg-[#e3e2e7]">{loaded.profile.coverage.map((group) => <div style={{ width: `${group.count / Math.max(1, totalCoverage) * 100}%`, background: group.color }} title={`${group.name}: ${group.count}`} />)}</div><div class="mt-3 space-y-2">{loaded.profile.coverage.map((group) => <div class="flex items-center justify-between text-xs"><span class="flex items-center gap-2 text-[#696672]"><span class="h-2 w-2 rounded-full" style={{ background: group.color }} />{group.name}</span><span class="font-mono">{group.count}</span></div>)}</div></div><div><p class="mb-2 text-xs font-semibold text-[#615f69]">Variation axes</p>{Object.entries(loaded.profile.axes).map(([tag, axis]) => <label class="mb-3 block"><span class="flex justify-between text-xs text-[#706d77]"><span class="font-mono font-semibold">{tag}</span><span>{axisValues[tag] ?? axis.default}</span></span><input class="mt-1 w-full accent-[#a43e59]" type="range" min={axis.min} max={axis.max} step={(axis.max-axis.min)/100} value={axisValues[tag] ?? axis.default} onInput={(event) => updateAxis(tag, Number(event.currentTarget.value))} /></label>)}{Object.keys(loaded.profile.axes).length === 0 ? <p class="rounded-md border border-dashed border-[#d5d3da] p-3 text-xs text-[#7c7983]">This static font has no variable axes.</p> : null}</div><div><p class="mb-2 text-xs font-semibold text-[#615f69]">Font metrics</p>{[['Family',loaded.profile.family],['Style',loaded.profile.style],['Ascender',loaded.profile.ascender],['Descender',loaded.profile.descender],['Tables',loaded.profile.tableTags.length]].map(([label,value]) => <div class="flex justify-between gap-3 border-b border-[#e5e4e8] py-2 text-xs"><span class="text-[#77747f]">{label}</span><span class="text-right font-mono font-semibold">{value}</span></div>)}</div></div> : null}
          </aside>

          <div class="flex min-h-0 min-w-0 flex-col">
            <div class="flex overflow-x-auto border-b border-[#dddce2] bg-[#f7f7f8] p-1">{([{id:'glyphs',label:'Glyph map',icon:Grid3X3},{id:'shaping',label:'Shaping',icon:Languages},{id:'tables',label:'OpenType tables',icon:TableProperties}] as Array<{id:View;label:string;icon:typeof Grid3X3}>).map((item) => <button class={`inline-flex min-w-36 items-center justify-center gap-2 rounded px-3 py-2 text-xs font-semibold ${view === item.id ? 'bg-white text-[#9c3a54] shadow-sm' : 'text-[#6e6b75]'}`} type="button" onClick={() => setView(item.id)}><item.icon size={14} />{item.label}</button>)}</div>
            <div class="h-[640px] min-h-0 flex-none overflow-hidden xl:h-auto xl:flex-1">{loaded ? view === 'glyphs' ? <GlyphGrid glyphs={visibleGlyphs} cssFamily={loaded.cssFamily} search={search} selected={selected?.glyphId ?? null} onSearch={setSearch} onSelect={setSelected} /> : view === 'shaping' ? <ShapingPanel loaded={loaded} text={previewText} size={previewSize} direction={direction} language={language} script={script} features={features} glyphs={shapedGlyphs} onText={setPreviewText} onSize={setPreviewSize} onDirection={setDirection} onLanguage={setLanguage} onScript={setScript} onFeature={(tag) => setFeatures((current) => current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag])} onShape={runShaping} /> : <div class="thin-scrollbar grid h-full grid-cols-[repeat(auto-fill,minmax(150px,1fr))] content-start gap-2 overflow-y-auto p-4">{loaded.profile.tableTags.map((tag) => <div class="rounded-md border border-[#dddce2] bg-[#fafafb] p-3"><p class="font-mono text-sm font-semibold text-[#9a3b54]">{tag}</p><p class="mt-1 text-xs text-[#77747f]">OpenType table present</p></div>)}</div> : <div class="flex h-full items-center justify-center"><Loader2 class="animate-spin text-[#a43e59]" size={28} /></div>}</div>
            <div class="border-t border-[#dddce2] bg-[#fafafb] px-4 py-2 text-xs text-[#74717c]" role="status" aria-live="polite">{status}</div>
          </div>

          <aside class="border-t border-[#dddce2] bg-[#f8f8f9] xl:border-l xl:border-t-0"><div class="border-b border-[#dddce2] p-4"><div class="flex items-center gap-2 text-sm font-semibold"><Braces size={16} /> Glyph inspector</div></div>{loaded && selected ? <div class="space-y-4 p-4"><div class="flex aspect-square max-h-64 items-center justify-center rounded-md border border-[#d9d7de] bg-white"><svg class="h-full w-full" viewBox="0 0 800 900"><path d={selectedPath} fill="#2b2933" /></svg></div><div><p class="text-center text-5xl" style={{ fontFamily: loaded.cssFamily, fontVariationSettings: variationCss || 'normal' }}>{selected.character}</p><p class="mt-2 text-center font-mono text-xs text-[#75727d]">{selected.name} · gid {selected.glyphId}</p></div><div class="grid grid-cols-2 gap-2">{[['Unicode',`U+${selected.codePoint.toString(16).toUpperCase().padStart(4,'0')}`],['Advance',selected.advance],['Glyph ID',selected.glyphId],['Character',selected.character]].map(([label,value]) => <div class="rounded-md border border-[#dddce2] bg-white p-3"><p class="text-xs text-[#7c7983]">{label}</p><p class="mt-1 font-mono text-xs font-semibold">{value}</p></div>)}</div></div> : <p class="p-8 text-center text-sm text-[#7c7983]">Select a glyph to inspect its outline and metrics.</p>}</aside>
        </section>
      </section>
    </main>
  )
}
