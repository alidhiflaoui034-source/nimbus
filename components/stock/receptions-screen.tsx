'use client'

import { useMemo, useState } from 'react'
import {
  ArrowDown, CalendarDays, Check, ChevronDown, FlaskConical, History, MoreVertical,
  Package, Pencil, Plus, ReceiptText, Search, Thermometer, X,
} from 'lucide-react'
import { cn } from '@/lib/utils'

type Product = { id: string; name: string; ref: string; supplier: string; unit: string; stock: number; seuil: number; cible: number; cold: string; unitPrice?: number }
type Arrival = { id: string; reference: string; supplier: string; time: string; lots: number; qty: number; total?: number; observation?: string; date: string; simple?: boolean }
type Reception = { id: number; product: string; lot: string; qty: number; expiry: string; date: string; time: string; arrival: string; supplier: string; unitPrice?: number; observation?: string }

const PRODUCTS: Product[] = [
  { id: 'aslo', name: 'ASLO-Latex', ref: 'LA-0510', supplier: 'Biolabo', unit: 'coffrets', stock: 6, seuil: 4, cible: 12, cold: '2–8 °C', unitPrice: 180 },
  { id: 'crp', name: 'CRP-Latex', ref: 'LA-0521', supplier: 'Biolabo', unit: 'coffrets', stock: 3, seuil: 4, cible: 10, cold: '2–8 °C', unitPrice: 260 },
  { id: 'bcid', name: 'BioFire BCID2 Panel', ref: 'RFIT-ASY-0147', supplier: 'bioMérieux', unit: 'coffrets', stock: 2, seuil: 3, cible: 10, cold: '15–25 °C', unitPrice: 640 },
  { id: 'rose', name: 'Rose Bengale', ref: 'RB-7730', supplier: 'Bio-Rad', unit: 'boîtes', stock: 2, seuil: 2, cible: 6, cold: '2–8 °C', unitPrice: 75 },
  { id: 'cipro', name: 'Disques Ciprofloxacine', ref: 'CT0425B', supplier: 'Oxoid', unit: 'cartouches', stock: 8, seuil: 3, cible: 12, cold: '15–25 °C', unitPrice: 210 },
]
const INITIAL_ARRIVALS: Arrival[] = [
  { id: 'BL-2026-118', reference: 'BL-2026-118', supplier: 'Biolabo', time: "Aujourd'hui 09:05", lots: 2, qty: 6, total: 1840, observation: 'Livraison complète', date: '2026-12-02' },
  { id: 'BL-2026-117', reference: 'BL-2026-117', supplier: 'bioMérieux', time: 'Hier 15:42', lots: 4, qty: 12, total: 3260, date: '2026-12-01' },
  { id: 'simple-2026-12-02', reference: 'Réceptions simples · Aujourd’hui', supplier: '2 fournisseurs · Sans BL', time: "Aujourd'hui", lots: 3, qty: 7, total: 920, date: '2026-12-02', simple: true },
]
const INITIAL_RECEPTIONS: Reception[] = [
  { id: 1, product: 'ASLO-Latex', lot: 'BL-88910', qty: 4, expiry: '18/09/2027', date: '02/12/2026', time: '09:08', arrival: 'BL-2026-118', supplier: 'Biolabo' },
  { id: 2, product: 'CRP-Latex', lot: 'CRP-88216', qty: 2, expiry: '04/10/2027', date: '02/12/2026', time: '09:06', arrival: 'BL-2026-118', supplier: 'Biolabo' },
  { id: 3, product: 'BioFire BCID2 Panel', lot: 'BF-2026-77', qty: 3, expiry: '12/08/2027', date: '01/12/2026', time: '15:42', arrival: 'BL-2026-117', supplier: 'bioMérieux' },
  { id: 4, product: 'Rose Bengale', lot: 'RB-7731', qty: 3, expiry: '03/07/2027', date: '02/12/2026', time: '08:55', arrival: 'simple-2026-12-02', supplier: 'Bio-Rad' },
]

function formatCurrency(amount: number) {
  return `${new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount)} DT`
}

function StatusPill({ product, quantity }: { product: Product; quantity: number }) {
  const total = product.stock + quantity
  const label = total <= 0 ? 'Rupture' : total <= product.seuil ? 'Stock bas' : total > product.cible ? '> Cible' : 'OK'
  const style = label === 'Rupture' ? 'bg-red-100 text-red-700' : label === 'Stock bas' ? 'bg-amber-100 text-amber-800' : label === '> Cible' ? 'bg-sky-100 text-sky-800' : 'bg-emerald-100 text-emerald-800'
  return <span className={cn('rounded-full px-2.5 py-1 text-[11px] font-semibold', style)}>{label}</span>
}

function StockImpact({ product, quantity }: { product: Product; quantity: number }) {
  const target = product.cible || 1
  const currentWidth = Math.min(100, product.stock / target * 100)
  const arrivalWidth = Math.min(100 - currentWidth, quantity / target * 100)
  const tick = Math.min(96, product.seuil / target * 100)
  const withQty = quantity > 0
  return (
    <section aria-label="Impact sur le stock" className={cn('rounded-xl border p-3.5 transition-colors duration-300', withQty ? 'border-teal-200 bg-emerald-50/70' : 'border-slate-200 bg-slate-50')}>
      <div className="flex items-center justify-between gap-3 text-xs">
        {withQty ? <p className="flex flex-wrap items-center gap-1.5 text-slate-600"><span className="size-2 rounded-full bg-slate-500" />Actuel ({product.stock}) <span className="text-slate-400">+</span><span className="size-2 rounded-full bg-emerald-500" /><span className="text-teal-800">Ce lot ({quantity})</span><span className="text-slate-400">→</span><strong className="text-sm font-bold text-slate-900">{product.stock + quantity} {product.unit}</strong></p> : <p className="text-slate-600">Stock actuel : <strong className="font-semibold text-slate-800">{product.stock} {product.unit}</strong></p>}
        <StatusPill product={product} quantity={quantity} />
      </div>
      <div className="relative mt-3 h-2 overflow-visible rounded-full bg-slate-200" aria-label={`Stock ${product.stock} sur cible ${product.cible}`}>
        <div className="absolute inset-y-0 left-0 rounded-l-full bg-slate-500 transition-[width] duration-500" style={{ width: `${currentWidth}%` }} />
        {withQty && <div className="absolute inset-y-0 bg-emerald-500 transition-[width,left] duration-500" style={{ left: `${currentWidth}%`, width: `${arrivalWidth}%` }} />}
        <div className="absolute -top-1 -bottom-1 w-[2px] -translate-x-1/2 bg-slate-800" style={{ left: `${tick}%` }} />
      </div>
      <div className="relative mt-2 h-3 text-[10px] tabular-nums text-slate-500">
        <span className="absolute -translate-x-1/2" style={{ left: `${tick}%` }}>Seuil {product.seuil}</span><span className="absolute right-0">Cible {product.cible}</span>
      </div>
    </section>
  )
}

function ArrivalCard({ arrival, selected, active, onSelect, onResume, onEdit }: { arrival: Arrival; selected: boolean; active: boolean; onSelect: () => void; onResume: () => void; onEdit: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false)
  return (
    <article className={cn('relative rounded-xl bg-white transition-colors', arrival.simple ? 'border border-dashed border-slate-300' : 'border', selected ? 'border-[1.5px] border-[#0F2622] bg-slate-50' : !arrival.simple && 'border-slate-200')}>
      <button type="button" onClick={onSelect} aria-pressed={selected} className="w-full rounded-xl px-3.5 py-3 pr-12 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]">
        <div className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">{arrival.simple ? <Package className="size-4" /> : <ReceiptText className="size-4" />}</span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <strong className="text-sm font-semibold text-slate-900">{arrival.reference}</strong>
              {active && <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800"><span className="size-1.5 animate-pulse rounded-full bg-emerald-500" />En cours</span>}
            </div>
            <p className="mt-0.5 text-xs text-slate-500">{arrival.supplier} · {arrival.time}</p>
          </div>
          {arrival.simple && <ChevronDown className="size-4 text-slate-400" />}
        </div>
        <div className="my-3 border-t border-dashed border-slate-200" />
        <div className="flex items-center justify-between gap-2 text-xs"><span className="text-slate-600">{arrival.lots} lots · {arrival.qty} coffrets</span>{arrival.total !== undefined && <strong className="tabular-nums text-slate-800">{formatCurrency(arrival.total)}</strong>}</div>
      </button>
      {!arrival.simple && <div className="absolute right-2 top-2" onClick={(event) => event.stopPropagation()}>
        <button type="button" aria-label={`Actions ${arrival.reference}`} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)} className="flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"><MoreVertical className="size-4" /></button>
        {menuOpen && <div className="absolute right-0 top-8 z-20 w-48 rounded-lg border border-slate-200 bg-white p-1 shadow-lg"><button type="button" onClick={() => { onResume(); setMenuOpen(false) }} className="w-full rounded-md px-3 py-2 text-left text-xs hover:bg-slate-50">+ Compléter cet arrivage</button><button type="button" onClick={() => { onEdit(); setMenuOpen(false) }} className="w-full rounded-md px-3 py-2 text-left text-xs hover:bg-slate-50">Modifier le n° BL</button></div>}
      </div>}
    </article>
  )
}

function ProductSearch({ query, setQuery, results, onSelect, onNew }: { query: string; setQuery: (query: string) => void; results: Product[]; onSelect: (product: Product) => void; onNew: () => void }) {
  const [open, setOpen] = useState(false)
  return <div className="relative flex gap-2">
    <div className="relative min-w-0 flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><input value={query} onChange={(e) => { setQuery(e.target.value); setOpen(true) }} onFocus={() => setOpen(true)} onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false); if (e.nativeEvent.isComposing || e.keyCode === 229) return; if (e.key === 'Enter' && results[0]) { e.preventDefault(); onSelect(results[0]); setOpen(false) } }} placeholder="Rechercher un produit ou scanner GTIN..." aria-label="Rechercher un produit ou scanner GTIN" className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10" />
    {open && <div className="absolute left-0 right-0 top-11 z-20 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
      {results.map((item) => <button key={item.id} type="button" onClick={() => { onSelect(item); setQuery(''); setOpen(false) }} className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left hover:bg-slate-50"><span><strong className="block text-sm">{item.name}</strong><span className="text-xs text-slate-500">Réf. {item.ref} · {item.supplier}</span></span><span className="rounded-full bg-sky-50 px-2 py-1 text-[10px] text-sky-800">{item.cold}</span></button>)}
      <button type="button" onClick={() => { setOpen(false); onNew() }} className="flex w-full items-center gap-2 rounded-lg border-t border-slate-100 px-3 py-2.5 text-left text-xs text-slate-500 hover:bg-slate-50"><FlaskConical className="size-3.5" />GTIN inconnu ? Simuler un scan et créer un produit</button>
    </div>}
    </div><button type="button" title="Nouveau produit" aria-label="Nouveau produit" onClick={onNew} className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-teal-600 hover:text-teal-700"><Plus className="size-4" /></button>
  </div>
}

function ReceptionHistory({ items, filter, setFilter, onEdit, onDelete }: { items: Reception[]; filter: string | null; setFilter: (id: string | null) => void; onEdit: (item: Reception) => void; onDelete: (item: Reception) => void }) {
  const [openMenuId, setOpenMenuId] = useState<number | null>(null)
  const visible = items.filter((item) => !filter || item.arrival === filter)
  return <section className="min-h-0 flex-1 overflow-y-auto border-t border-slate-100 px-5 pb-4 pt-4">
    <div className="flex items-center justify-between gap-2"><h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900"><History className="size-4 text-[#0F766E]" />Dernières réceptions</h2>{filter ? <button type="button" onClick={() => setFilter(null)} className="inline-flex items-center gap-1 rounded-full bg-[#e2efec] px-2 py-0.5 text-xs font-medium text-[#0F2622] hover:bg-[#d3e7e2]"><span aria-hidden>∇</span>{filter}<X className="size-3" aria-label="Retirer le filtre" /></button> : null}</div>
    <ol className="mt-4 flex flex-col">{visible.length ? visible.map((item, index) => <li key={item.id} className="group relative flex gap-3 pb-4 last:pb-0">{index < visible.length - 1 && <span className="absolute bottom-0 left-[15px] top-8 w-px bg-slate-200" aria-hidden />}<span className="relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-800"><ArrowDown className="size-4" /></span><div className="flex min-w-0 flex-1 items-start justify-between gap-3 pt-0.5"><div className="min-w-0"><p className="truncate text-sm font-medium text-slate-900">{item.product}<span className="ml-2 font-mono text-xs font-normal text-slate-500">lot {item.lot}</span></p><p className="mt-0.5 text-xs text-slate-500">{item.date} · {item.time} · Exp. {item.expiry}</p></div><div className="relative flex shrink-0 items-center gap-1"><span className="text-sm font-semibold tabular-nums text-emerald-700">+{item.qty}</span><button type="button" aria-label={`Actions du lot ${item.lot}`} aria-expanded={openMenuId === item.id} onClick={() => setOpenMenuId((id) => id === item.id ? null : item.id)} className="flex size-7 items-center justify-center rounded-md text-slate-400 opacity-70 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"><MoreVertical className="size-4" /></button>{openMenuId === item.id && <div className="absolute right-0 top-8 z-20 w-36 rounded-lg border border-slate-200 bg-white p-1 shadow-lg"><button type="button" onClick={() => { onEdit(item); setOpenMenuId(null) }} className="w-full rounded-md px-3 py-2 text-left text-xs hover:bg-slate-50">Modifier le lot</button><button type="button" onClick={() => { onDelete(item); setOpenMenuId(null) }} className="w-full rounded-md px-3 py-2 text-left text-xs text-red-700 hover:bg-red-50">Supprimer</button></div>}</div></div></li>) : <li className="py-8 text-center text-sm text-slate-500">Aucune réception pour cet arrivage.</li>}</ol>
  </section>
}

export function ReceptionsScreen() {
  const [mode, setMode] = useState<'simple' | 'bl'>('simple')
  const [selected, setSelected] = useState<Product | null>(null)
  const [query, setQuery] = useState('')
  const [quantity, setQuantity] = useState('')
  const [lotNumber, setLotNumber] = useState('')
  const [expiry, setExpiry] = useState('2027-09-18')
  const [receptionDate, setReceptionDate] = useState('2026-12-02')
  const [observation, setObservation] = useState('')
  const [showObservation, setShowObservation] = useState(false)
  const [blReference, setBlReference] = useState('')
  const [activeBl, setActiveBl] = useState<Arrival | null>(null)
  const [arrivals, setArrivals] = useState(INITIAL_ARRIVALS)
  const [receptions, setReceptions] = useState(INITIAL_RECEPTIONS)
  const [products, setProducts] = useState(PRODUCTS)
  const [filter, setFilter] = useState<string | null>(null)
  const [alertDismissed, setAlertDismissed] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [newName, setNewName] = useState('Réactif GTIN-3760094201842')
  const [notice, setNotice] = useState('')
  const [editingReception, setEditingReception] = useState<Reception | null>(null)
  const [editLot, setEditLot] = useState('')
  const [editQuantity, setEditQuantity] = useState('')
  const [editExpiry, setEditExpiry] = useState('')
  const [editingArrival, setEditingArrival] = useState<Arrival | null>(null)
  const [arrivalDraft, setArrivalDraft] = useState('')
  const results = useMemo(() => products.filter((p) => `${p.name} ${p.ref} ${p.supplier}`.toLowerCase().includes(query.toLowerCase())), [products, query])
  const qty = Number(quantity) || 0
  const daysToExpiry = Math.ceil((new Date(`${expiry}T00:00:00`).getTime() - new Date('2026-12-02T00:00:00').getTime()) / 86_400_000)
  const months = Math.max(0, Math.floor(daysToExpiry / 30.44))
  const vendorMismatch = Boolean(mode === 'bl' && activeBl && selected && selected.supplier !== activeBl.supplier && !alertDismissed)

  function clearLot() { setSelected(null); setQuantity(''); setLotNumber(''); setQuery(''); setExpiry('2027-09-18'); setAlertDismissed(false); setNotice('') }
  function selectProduct(product: Product) { setSelected(product); setAlertDismissed(false); setNotice('') }
  function resumeArrival(arrival: Arrival) {
    setNotice(''); setMode('bl'); setActiveBl(arrival); setBlReference(arrival.reference); setReceptionDate(arrival.date); setFilter(arrival.id); setObservation(arrival.observation || '');
  }
  function finishBl() { setNotice(''); setActiveBl(null); setMode('simple'); setBlReference(''); setFilter(null) }
  function submitReception() {
    if (!selected || !lotNumber.trim() || qty <= 0 || !expiry) { setNotice('Renseignez le produit, le numéro de lot, une quantité et une péremption.'); return }
    const arrivalId = mode === 'bl' ? activeBl?.id || blReference.trim() || 'BL-2026-119' : 'simple-2026-12-02'
    const reference = mode === 'bl' ? arrivalId : 'Réceptions simples · Aujourd’hui'
    setProducts((prev) => prev.map((product) => product.id === selected.id ? { ...product, stock: product.stock + qty } : product))
    const dateParts = receptionDate.split('-')
    setReceptions((prev) => [{ id: Date.now(), product: selected.name, lot: lotNumber.trim(), qty, expiry: `${expiry.slice(8, 10)}/${expiry.slice(5, 7)}/${expiry.slice(0, 4)}`, date: `${dateParts[2]}/${dateParts[1]}/${dateParts[0]}`, time: new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' }).format(new Date()), arrival: arrivalId, supplier: selected.supplier, unitPrice: selected.unitPrice, observation: observation || undefined }, ...prev])
    if (mode === 'bl') {
      let arrival = activeBl || arrivals.find((a) => a.id === arrivalId)
      if (!arrival) arrival = { id: arrivalId, reference, supplier: selected.supplier, time: "Aujourd'hui 09:05", lots: 0, qty: 0, date: receptionDate }
      const nextArrival = { ...arrival, reference, lots: arrival.lots + 1, qty: arrival.qty + qty, total: selected.unitPrice === undefined ? undefined : (arrival.total ?? 0) + selected.unitPrice * qty, observation: observation || arrival.observation }
      setArrivals((prev) => [nextArrival, ...prev.filter((a) => a.id !== arrivalId)])
      setActiveBl(nextArrival); setBlReference(reference); setFilter(arrivalId); setNotice('Lot ajouté au bon de livraison.')
    } else {
      const supplierCount = new Set([...receptions.filter((item) => item.arrival === arrivalId).map((item) => item.supplier), selected.supplier]).size
      const supplierLabel = `${supplierCount} fournisseur${supplierCount === 1 ? '' : 's'} · Sans BL`
      setArrivals((prev) => prev.map((arrival) => arrival.id === arrivalId ? { ...arrival, supplier: supplierLabel, lots: arrival.lots + 1, qty: arrival.qty + qty, total: selected.unitPrice === undefined ? undefined : (arrival.total ?? 0) + selected.unitPrice * qty } : arrival))
      setNotice('Lot enregistré dans les réceptions simples.')
    }
    setSelected(null); setQuantity(''); setLotNumber(''); setQuery('')
  }
  function openReceptionEdit(item: Reception) {
    setEditingReception(item); setEditLot(item.lot); setEditQuantity(String(item.qty)); setEditExpiry(item.expiry.split('/').reverse().join('-'))
  }
  function saveReceptionEdit() {
    if (!editingReception || !editLot.trim() || Number(editQuantity) <= 0 || !editExpiry) return
    const nextQuantity = Number(editQuantity)
    const nextExpiry = `${editExpiry.slice(8, 10)}/${editExpiry.slice(5, 7)}/${editExpiry.slice(0, 4)}`
    setProducts((prev) => prev.map((product) => product.name === editingReception.product ? { ...product, stock: Math.max(0, product.stock + nextQuantity - editingReception.qty) } : product))
    setReceptions((prev) => prev.map((item) => item.id === editingReception.id ? { ...item, lot: editLot.trim(), qty: nextQuantity, expiry: nextExpiry } : item))
    const editedArrival = arrivals.find((arrival) => arrival.id === editingReception.arrival)
    const nextTotal = editingReception.unitPrice === undefined ? undefined : Math.max(0, (editedArrival?.total ?? 0) + (nextQuantity - editingReception.qty) * editingReception.unitPrice)
    setArrivals((prev) => prev.map((arrival) => arrival.id === editingReception.arrival ? { ...arrival, qty: Math.max(0, arrival.qty + nextQuantity - editingReception.qty), total: nextTotal } : arrival))
    if (activeBl?.id === editingReception.arrival) setActiveBl((current) => current ? { ...current, qty: Math.max(0, current.qty + nextQuantity - editingReception.qty), total: nextTotal } : current)
    setEditingReception(null)
  }
  function deleteReception(item: Reception) {
    setProducts((prev) => prev.map((product) => product.name === item.product ? { ...product, stock: Math.max(0, product.stock - item.qty) } : product))
    setReceptions((prev) => prev.filter((reception) => reception.id !== item.id))
    const deletedArrival = arrivals.find((arrival) => arrival.id === item.arrival)
    const nextTotal = item.unitPrice === undefined ? undefined : Math.max(0, (deletedArrival?.total ?? 0) - item.qty * item.unitPrice)
    setArrivals((prev) => prev.map((arrival) => arrival.id === item.arrival ? { ...arrival, lots: Math.max(0, arrival.lots - 1), qty: Math.max(0, arrival.qty - item.qty), total: nextTotal } : arrival))
    if (activeBl?.id === item.arrival) setActiveBl((current) => current ? { ...current, lots: Math.max(0, current.lots - 1), qty: Math.max(0, current.qty - item.qty), total: nextTotal } : current)
  }
  function saveArrivalReference() {
    if (!editingArrival || !arrivalDraft.trim()) return
    const reference = arrivalDraft.trim()
    if (arrivals.some((arrival) => arrival.id !== editingArrival.id && arrival.reference.toLowerCase() === reference.toLowerCase())) return
    const oldId = editingArrival.id
    const updated = { ...editingArrival, id: reference, reference }
    setArrivals((prev) => prev.map((arrival) => arrival.id === oldId ? updated : arrival))
    setReceptions((prev) => prev.map((item) => item.arrival === oldId ? { ...item, arrival: reference } : item))
    if (activeBl?.id === oldId) setActiveBl(updated)
    if (filter === oldId) setFilter(reference)
    if (blReference === oldId) setBlReference(reference)
    setEditingArrival(null)
  }
  function createProduct() {
    const product: Product = { id: `gtin-${Date.now()}`, name: newName.trim() || 'Nouveau réactif', ref: 'GTIN-3760094201842', supplier: 'Nouveau fournisseur', unit: 'coffrets', stock: 0, seuil: 3, cible: 10, cold: '2–8 °C' }
    setProducts((prev) => [product, ...prev]); selectProduct(product); setModalOpen(false); setNotice('Nouveau produit créé et sélectionné.')
  }
  const activeDate = activeBl?.date || receptionDate
  const headerOpen = mode === 'bl' && !activeBl

  return <div className="flex min-w-0 flex-1 flex-col gap-6 p-5 lg:p-8">
    <header><p className="text-sm font-medium text-[#0F766E]">OPÉRATIONS</p><h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#0F2622] lg:text-3xl">Réceptions</h1><p className="mt-1 text-sm text-muted-foreground">Enregistrez les lots reçus par scan GTIN ou saisie rapide.</p></header>
    <div className="grid min-w-0 items-start gap-6 xl:grid-cols-[1.08fr_0.92fr]">
      <section className="min-w-0">
        <div role="tablist" aria-label="Mode de réception" className="flex items-end gap-1">
          <button type="button" role="tab" aria-selected={mode === 'simple'} onClick={() => { setNotice(''); setMode('simple'); setActiveBl(null); setFilter(null) }} className={cn('relative -mb-[1.5px] rounded-t-xl px-4 py-3 text-sm font-medium transition-colors', mode === 'simple' ? 'z-10 border border-b-0 border-slate-200 bg-white text-[#0F2622]' : 'text-slate-500 hover:bg-white/50 hover:text-slate-700')}>Réception simple</button>
          <button type="button" role="tab" aria-selected={mode === 'bl'} onClick={() => { setNotice(''); setMode('bl'); setFilter(null) }} className={cn('relative -mb-[1.5px] flex items-center gap-2 rounded-t-xl px-4 py-3 text-sm font-medium transition-colors', mode === 'bl' ? 'z-10 border-[1.5px] border-b-0 border-teal-700 bg-slate-50 text-teal-900' : 'text-slate-500 hover:bg-white/50 hover:text-slate-700')}><ReceiptText className="size-4" />Bon de livraison / Facture</button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); submitReception() }} className={cn('relative rounded-b-2xl rounded-tr-2xl bg-white transition-all duration-200', mode === 'simple' ? 'rounded-tl-none border border-slate-200 shadow-[0_1px_2px_rgba(15,41,38,0.06)]' : 'rounded-tl-2xl border-[1.5px] border-teal-700 bg-white ring-4 ring-teal-500/5')}>
          {mode === 'bl' && <div className="border-b border-dashed border-slate-300 bg-slate-50 px-5 py-4">
            {activeBl ? <div className="flex items-center justify-between gap-3"><div className="min-w-0"><p className="truncate text-sm font-semibold text-slate-900">{activeBl.reference} <span className="font-normal text-slate-500">· {activeBl.supplier}{activeBl.observation && ` · “${activeBl.observation}”`}</span></p><p className="mt-0.5 text-xs text-slate-500">Réception du {activeBl.date.split('-').reverse().join('/')}</p></div><div className="flex shrink-0 items-center gap-2"><button type="button" onClick={() => setActiveBl(null)} aria-label="Modifier le bon de livraison" className="flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-white"><Pencil className="size-3.5" /></button><button type="button" onClick={finishBl} className="h-8 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-100">Terminer</button></div></div> : <div className="grid gap-3 sm:grid-cols-2"><label className="flex flex-col gap-1.5 text-xs font-medium text-slate-600">N° BL / Facture *<input required list="existing-bls" value={blReference} onChange={(e) => { const value = e.target.value; setBlReference(value); const existing = arrivals.find((arrival) => !arrival.simple && arrival.reference.toLowerCase() === value.trim().toLowerCase()); if (existing) resumeArrival(existing); else setActiveBl(null) }} placeholder="ex. BL-2026-119" className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal text-slate-900 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10" /><datalist id="existing-bls">{arrivals.filter((a) => !a.simple).map((a) => <option key={a.id} value={a.reference}>{a.supplier}</option>)}</datalist></label><label className="flex flex-col gap-1.5 text-xs font-medium text-slate-600">Observation (facultatif)<input value={observation} onChange={(e) => setObservation(e.target.value)} placeholder="Ex. Livraison complète" className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal text-slate-900 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10" /></label></div>}
          </div>}
          <div className="flex flex-col gap-4 p-5">
            <div><label className="mb-1.5 block text-xs font-semibold text-slate-600">Produit</label>{selected ? <div className="flex min-w-0 gap-2"><div className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3"><strong className="truncate text-sm text-slate-900">{selected.name}</strong><span className="hidden shrink-0 text-xs text-slate-500 sm:inline">Réf. {selected.ref}</span><span className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-full bg-sky-100 px-2 py-1 text-[10px] font-medium text-sky-800"><Thermometer className="size-3" />{selected.cold}</span><button type="button" onClick={clearLot} aria-label="Changer de produit" className="flex size-6 shrink-0 items-center justify-center rounded text-slate-400 hover:bg-slate-200 hover:text-slate-700"><X className="size-3.5" /></button></div><button type="button" title="Nouveau produit" aria-label="Nouveau produit" onClick={() => setModalOpen(true)} className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-teal-600 hover:text-teal-700"><Plus className="size-4" /></button></div> : <ProductSearch query={query} setQuery={setQuery} results={results} onSelect={selectProduct} onNew={() => setModalOpen(true)} />}
              {vendorMismatch && <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900"><span>Fournisseur différent : {selected?.supplier} (BL en cours : {activeBl?.supplier})</span><div className="flex items-center gap-3"><button type="button" onClick={() => { finishBl(); setAlertDismissed(true) }} className="font-semibold underline underline-offset-2">Terminer le BL et continuer</button><button type="button" onClick={() => setAlertDismissed(true)} className="text-amber-800/75 hover:text-amber-950">Garder dans ce BL</button></div></div>}
            </div>
            {selected && <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-600">Numéro de lot<input required value={lotNumber} onChange={(e) => setLotNumber(e.target.value)} placeholder="ex. 2011876" className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal text-slate-900 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10" /></label>
              <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-600">Quantité reçue<div className="relative"><input required min="1" type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="0" className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 pr-20 text-right text-sm font-normal text-slate-900 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10" /><span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">{selected.unit}</span></div></label>
              <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-600">Date de péremption<div className="relative"><input required type="date" value={expiry} onChange={(e) => setExpiry(e.target.value)} className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 pr-8 text-sm font-normal text-slate-900 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10" /><CalendarDays className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" /></div><span className={cn('text-[11px] font-medium', daysToExpiry < 90 ? 'text-amber-700' : 'text-emerald-700')}>{daysToExpiry < 0 ? 'Péremption dépassée' : daysToExpiry < 90 ? `À surveiller · ${months} mois` : `Valide ${months} mois`}</span></label>
              <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-600">Date de réception<div className="relative"><input required type="date" disabled={Boolean(activeBl)} value={activeDate} onChange={(e) => setReceptionDate(e.target.value)} className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 pr-8 text-sm font-normal text-slate-900 outline-none disabled:bg-slate-100 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10" /><CalendarDays className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" /></div>{activeBl && <span className="text-[11px] text-slate-400">Date du BL verrouillée</span>}</label>
            </div>}
            {selected && <StockImpact product={selected} quantity={qty} />}
            {mode === 'simple' && <div>{showObservation ? <label className="block text-xs font-medium text-slate-600">Observation (facultatif)<input value={observation} onChange={(e) => setObservation(e.target.value)} placeholder="Ajouter un commentaire sur cette réception" className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal text-slate-900 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10" /></label> : <button type="button" onClick={() => setShowObservation(true)} className="text-xs font-medium text-teal-800 hover:text-teal-950">+ Ajouter une observation (facultatif)</button>}</div>}
            {notice && <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800">{notice}</p>}
          </div>
          <footer className="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-3"><button type="button" onClick={() => { clearLot(); setNotice('') }} className="h-9 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50">Effacer</button><button type="submit" disabled={!selected} className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#0F2622] px-4 text-sm font-medium text-white shadow-sm hover:bg-[#115E59] disabled:cursor-not-allowed disabled:opacity-45"><Check className="size-4" />{mode === 'bl' ? 'Ajouter au BL' : 'Enregistrer le lot'}</button></footer>
        </form>
      </section>

      <aside className="flex min-h-[620px] min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,41,38,0.06),0_8px_28px_-16px_rgba(15,41,38,0.2)]">
        <section className="px-5 pb-4 pt-5"><div className="mb-3 flex items-center justify-between gap-2"><h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900"><ReceiptText className="size-4 text-[#0F766E]" />Derniers arrivages</h2><span className="text-[11px] text-slate-400">Cliquez pour filtrer</span></div><div className="flex flex-col gap-2.5">{arrivals.map((arrival) => <ArrivalCard key={arrival.id} arrival={arrival} selected={filter === arrival.id} active={activeBl?.id === arrival.id} onSelect={() => setFilter((current) => current === arrival.id ? null : arrival.id)} onResume={() => resumeArrival(arrival)} onEdit={() => { setEditingArrival(arrival); setArrivalDraft(arrival.reference) }} />)}</div></section>
        <ReceptionHistory items={receptions} filter={filter} setFilter={setFilter} onEdit={openReceptionEdit} onDelete={deleteReception} />
      </aside>
    </div>
    {modalOpen && <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2622]/35 p-4" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setModalOpen(false) }}><section role="dialog" aria-modal="true" aria-labelledby="new-product-title" className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"><div className="flex items-start justify-between"><div><span className="flex size-10 items-center justify-center rounded-xl bg-teal-50 text-teal-800"><FlaskConical className="size-5" /></span><h2 id="new-product-title" className="mt-4 text-lg font-semibold text-slate-900">Nouveau produit</h2><p className="mt-1 text-sm text-slate-500">Vérifiez les informations du produit scanné.</p></div><button type="button" onClick={() => setModalOpen(false)} aria-label="Fermer" className="flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"><X className="size-4" /></button></div><label className="mt-5 block text-xs font-medium text-slate-600">Désignation<input value={newName} onChange={(e) => setNewName(e.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10" /></label><div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-600"><p>GTIN détecté <span className="float-right font-mono text-slate-800">3760094201842</span></p><p className="mt-2">Conservation <span className="float-right font-medium text-slate-800">2–8 °C</span></p></div><div className="mt-6 flex justify-end gap-2"><button type="button" onClick={() => setModalOpen(false)} className="h-9 rounded-lg border border-slate-200 px-3 text-sm text-slate-700 hover:bg-slate-50">Annuler</button><button type="button" onClick={createProduct} className="h-9 rounded-lg bg-[#0F2622] px-4 text-sm font-medium text-white hover:bg-[#115E59]">Créer et sélectionner</button></div></section></div>}
    {editingReception && <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2622]/35 p-4" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setEditingReception(null) }}><section role="dialog" aria-modal="true" aria-labelledby="edit-reception-title" className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"><h2 id="edit-reception-title" className="text-lg font-semibold text-slate-900">Modifier le lot</h2><p className="mt-1 text-sm text-slate-500">{editingReception.product} · {editingReception.arrival}</p><div className="mt-5 grid grid-cols-2 gap-3"><label className="flex flex-col gap-1.5 text-xs font-medium text-slate-600">Numéro de lot<input value={editLot} onChange={(e) => setEditLot(e.target.value)} className="h-10 rounded-lg border border-slate-200 px-3 text-sm font-normal text-slate-900" /></label><label className="flex flex-col gap-1.5 text-xs font-medium text-slate-600">Quantité<input type="number" min="1" value={editQuantity} onChange={(e) => setEditQuantity(e.target.value)} className="h-10 rounded-lg border border-slate-200 px-3 text-sm font-normal text-slate-900" /></label><label className="col-span-2 flex flex-col gap-1.5 text-xs font-medium text-slate-600">Date de péremption<input type="date" value={editExpiry} onChange={(e) => setEditExpiry(e.target.value)} className="h-10 rounded-lg border border-slate-200 px-3 text-sm font-normal text-slate-900" /></label></div><div className="mt-6 flex justify-end gap-2"><button type="button" onClick={() => setEditingReception(null)} className="h-9 rounded-lg border border-slate-200 px-3 text-sm text-slate-700">Annuler</button><button type="button" onClick={saveReceptionEdit} className="h-9 rounded-lg bg-[#0F2622] px-4 text-sm font-medium text-white">Enregistrer</button></div></section></div>}
    {editingArrival && <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2622]/35 p-4" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setEditingArrival(null) }}><section role="dialog" aria-modal="true" aria-labelledby="edit-arrival-title" className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"><h2 id="edit-arrival-title" className="text-lg font-semibold text-slate-900">Modifier le n° BL</h2><label className="mt-5 block text-xs font-medium text-slate-600">N° BL / Facture<input value={arrivalDraft} onChange={(e) => setArrivalDraft(e.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900" /></label><div className="mt-6 flex justify-end gap-2"><button type="button" onClick={() => setEditingArrival(null)} className="h-9 rounded-lg border border-slate-200 px-3 text-sm text-slate-700">Annuler</button><button type="button" onClick={saveArrivalReference} className="h-9 rounded-lg bg-[#0F2622] px-4 text-sm font-medium text-white">Enregistrer</button></div></section></div>}
  </div>
}
