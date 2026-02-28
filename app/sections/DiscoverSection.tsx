'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { callAIAgent } from '@/lib/aiAgent'
import { copyToClipboard } from '@/lib/clipboard'
import { FiSearch, FiBookmark, FiMessageSquare, FiShield, FiX, FiSend, FiCopy, FiLoader, FiExternalLink, FiMapPin, FiPackage, FiCheck } from 'react-icons/fi'

interface DiscoverSectionProps {
  showSample: boolean
  onOpenMessages: (vendorId: string) => void
}

const DEAL_AGENT_ID = '69a375fb3b5e8b913b82c65b'

interface DealInquiryResponse {
  inquiry_messages?: Array<{ tone?: string; subject?: string; message?: string }>
  negotiation_tips?: string[]
  follow_up_questions?: string[]
  summary?: string
}

const TIER_COLORS: Record<string, string> = {
  SEED: 'bg-emerald-900/50 text-emerald-400 border-emerald-700',
  GROWTH: 'bg-blue-900/50 text-blue-400 border-blue-700',
  DOMINANT: 'bg-purple-900/50 text-purple-400 border-purple-700',
  LEGACY: 'bg-amber-900/50 text-amber-400 border-amber-700',
}

const MOCK_VENDORS = [
  { id: 'v1', name: 'GreenLeaf Extracts', industry: 'Cannabis', tier: 'DOMINANT', verified: true, region: 'California', products: [{ name: 'Premium CO2 Extract', moq: '100 units', price: '$45-65/unit' }, { name: 'Full Spectrum Tincture', moq: '50 units', price: '$30-50/unit' }, { name: 'Live Resin Cartridge', moq: '200 units', price: '$20-35/unit' }], description: 'Leading extractor of premium cannabis concentrates with full COA compliance.' },
  { id: 'v2', name: 'MycoPure Labs', industry: 'Mycology', tier: 'GROWTH', verified: true, region: 'Pacific Northwest', products: [{ name: 'Lions Mane Culture Kit', moq: '25 units', price: '$15-25/unit' }, { name: 'Reishi Extract Powder', moq: '50 units', price: '$40-60/unit' }], description: 'Research-grade mycology supplies and functional mushroom extracts.' },
  { id: 'v3', name: 'Heritage Hemp Co', industry: 'Cannabis', tier: 'LEGACY', verified: true, region: 'Colorado', products: [{ name: 'Organic Hemp Flower', moq: '500 lbs', price: '$200-400/lb' }, { name: 'CBD Isolate', moq: '1 kg', price: '$800-1200/kg' }], description: 'Multi-generational hemp farm with USDA organic certification.' },
  { id: 'v4', name: 'Spore Sciences', industry: 'Mycology', tier: 'SEED', verified: true, region: 'Northeast', products: [{ name: 'Gourmet Spore Syringe', moq: '10 units', price: '$12-18/unit' }], description: 'Premium spore cultures for gourmet and research applications.' },
  { id: 'v5', name: 'Kush Valley Farms', industry: 'Cannabis', tier: 'GROWTH', verified: true, region: 'California', products: [{ name: 'Indoor Premium Flower', moq: '100 lbs', price: '$1200-2000/lb' }, { name: 'Pre-Roll Pack 6ct', moq: '500 packs', price: '$8-15/pack' }], description: 'Craft indoor cannabis cultivator with 50+ strains.' },
  { id: 'v6', name: 'Fungi Forward', industry: 'Mycology', tier: 'DOMINANT', verified: true, region: 'Pacific Northwest', products: [{ name: 'Mushroom Growing Kit', moq: '100 units', price: '$25-40/unit' }, { name: 'Substrate Blocks', moq: '200 blocks', price: '$8-15/block' }], description: 'Full-stack mycology supplies from substrate to fruiting chambers.' },
  { id: 'v7', name: 'CounterCulture Supply', industry: 'Counterculture', tier: 'GROWTH', verified: false, region: 'Southeast', products: [{ name: 'Custom Rolling Papers', moq: '1000 packs', price: '$1-3/pack' }, { name: 'Branded Accessories Kit', moq: '250 kits', price: '$10-20/kit' }], description: 'Wholesale counterculture accessories and branded merchandise.' },
  { id: 'v8', name: 'TerraGrow Organics', industry: 'Cannabis', tier: 'GROWTH', verified: true, region: 'Colorado', products: [{ name: 'Organic Soil Mix', moq: '50 bags', price: '$15-25/bag' }, { name: 'Nutrient Pack', moq: '100 packs', price: '$20-35/pack' }], description: 'Organic growing media and nutrients for compliant cultivation.' },
]

const FILTERS = ['All', 'Cannabis', 'Mycology', 'Counterculture']
const TIER_FILTERS = ['All Tiers', 'SEED', 'GROWTH', 'DOMINANT', 'LEGACY']

export default function DiscoverSection({ showSample, onOpenMessages }: DiscoverSectionProps) {
  const [search, setSearch] = useState('')
  const [industryFilter, setIndustryFilter] = useState('All')
  const [tierFilter, setTierFilter] = useState('All Tiers')
  const [verifiedOnly, setVerifiedOnly] = useState(false)
  const [selectedVendor, setSelectedVendor] = useState<typeof MOCK_VENDORS[0] | null>(null)
  const [savedVendors, setSavedVendors] = useState<Set<string>>(new Set())

  // Deal Inquiry state
  const [showInquiry, setShowInquiry] = useState(false)
  const [inquiryForm, setInquiryForm] = useState({ products: '', quantity: '', timeline: '', budget: '' })
  const [inquiryLoading, setInquiryLoading] = useState(false)
  const [inquiryResult, setInquiryResult] = useState<DealInquiryResponse | null>(null)
  const [inquiryError, setInquiryError] = useState('')
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null)

  const vendors = showSample ? MOCK_VENDORS : []
  const filtered = vendors.filter(v => {
    if (search && !v.name.toLowerCase().includes(search.toLowerCase())) return false
    if (industryFilter !== 'All' && v.industry !== industryFilter) return false
    if (tierFilter !== 'All Tiers' && v.tier !== tierFilter) return false
    if (verifiedOnly && !v.verified) return false
    return true
  })

  const toggleSave = (id: string) => {
    setSavedVendors(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id); else next.add(id)
      return next
    })
  }

  const handleDraftInquiry = async () => {
    if (!selectedVendor) return
    setInquiryLoading(true)
    setInquiryError('')
    setInquiryResult(null)
    const msg = `Draft a deal inquiry for vendor "${selectedVendor.name}" in the ${selectedVendor.industry} industry. Products of interest: ${inquiryForm.products || 'General inquiry'}. Desired quantity: ${inquiryForm.quantity || 'TBD'}. Timeline: ${inquiryForm.timeline || 'Flexible'}. Budget range: ${inquiryForm.budget || 'Open to discussion'}. Vendor products available: ${selectedVendor.products.map(p => `${p.name} (MOQ: ${p.moq}, Price: ${p.price})`).join('; ')}.`
    try {
      const result = await callAIAgent(msg, DEAL_AGENT_ID)
      if (result.success) {
        let data = result?.response?.result
        if (typeof data === 'string') {
          try { data = JSON.parse(data) } catch { /* use as-is */ }
        }
        setInquiryResult(data as DealInquiryResponse)
      } else {
        setInquiryError(result?.error ?? 'Failed to generate inquiry')
      }
    } catch (e: unknown) {
      setInquiryError(e instanceof Error ? e.message : 'Unknown error')
    }
    setInquiryLoading(false)
  }

  const handleCopy = async (text: string, idx: number) => {
    await copyToClipboard(text)
    setCopiedIdx(idx)
    setTimeout(() => setCopiedIdx(null), 2000)
  }

  return (
    <div className="h-full flex flex-col">
      {/* Search */}
      <div className="p-4 pb-2 space-y-3">
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
          <Input placeholder="Search vendors..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        {/* Filter chips */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {FILTERS.map(f => (
            <Badge key={f} variant={industryFilter === f ? 'default' : 'outline'} className="cursor-pointer flex-shrink-0 text-xs" onClick={() => setIndustryFilter(f)}>{f}</Badge>
          ))}
          <Separator orientation="vertical" className="h-5 mx-1" />
          {TIER_FILTERS.map(f => (
            <Badge key={f} variant={tierFilter === f ? 'default' : 'outline'} className="cursor-pointer flex-shrink-0 text-xs" onClick={() => setTierFilter(f)}>{f}</Badge>
          ))}
          <Badge variant={verifiedOnly ? 'default' : 'outline'} className="cursor-pointer flex-shrink-0 text-xs" onClick={() => setVerifiedOnly(!verifiedOnly)}>
            <FiShield size={10} className="mr-1" /> Verified
          </Badge>
        </div>
      </div>

      {/* Vendor Grid */}
      <ScrollArea className="flex-1 px-4 pb-24">
        {filtered.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 pb-4">
            {filtered.map(v => (
              <Card key={v.id} className="shadow-md cursor-pointer hover:border-accent/50 transition-colors" onClick={() => setSelectedVendor(v)}>
                <CardContent className="pt-4 space-y-2">
                  <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center text-sm font-bold">{v.name.charAt(0)}{v.name.split(' ')[1]?.charAt(0) ?? ''}</div>
                  <p className="text-sm font-semibold truncate">{v.name}</p>
                  <div className="flex flex-wrap gap-1">
                    <Badge variant="outline" className="text-[10px] px-1">{v.industry}</Badge>
                    <Badge className={`text-[10px] px-1 border ${TIER_COLORS[v.tier] ?? ''}`}>{v.tier}</Badge>
                  </div>
                  {v.verified && <div className="flex items-center gap-1 text-accent text-xs"><FiShield size={10} /> Verified</div>}
                  <p className="text-xs text-muted-foreground flex items-center gap-1"><FiMapPin size={10} />{v.region}</p>
                  <div className="flex gap-1 mt-1">
                    <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={e => { e.stopPropagation(); toggleSave(v.id) }}>
                      <FiBookmark size={12} className={savedVendors.has(v.id) ? 'fill-current text-accent' : ''} />
                    </Button>
                    <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={e => { e.stopPropagation(); onOpenMessages(v.id) }}>
                      <FiMessageSquare size={12} />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground text-sm">
            {showSample ? 'No vendors match your filters' : 'Enable sample data to preview vendors'}
          </div>
        )}
      </ScrollArea>

      {/* Vendor Booth Dialog */}
      <Dialog open={!!selectedVendor} onOpenChange={open => { if (!open) { setSelectedVendor(null); setShowInquiry(false); setInquiryResult(null) } }}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto bg-card">
          {selectedVendor && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-xl bg-secondary flex items-center justify-center text-xl font-bold">{selectedVendor.name.charAt(0)}</div>
                  <div>
                    <DialogTitle className="flex items-center gap-2">
                      {selectedVendor.name}
                      {selectedVendor.verified && <FiShield className="text-accent" size={14} />}
                    </DialogTitle>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs">{selectedVendor.industry}</Badge>
                      <Badge className={`text-xs border ${TIER_COLORS[selectedVendor.tier] ?? ''}`}>{selectedVendor.tier}</Badge>
                      <span className="text-xs text-muted-foreground flex items-center gap-1"><FiMapPin size={10} />{selectedVendor.region}</span>
                    </div>
                  </div>
                </div>
              </DialogHeader>

              <p className="text-sm text-muted-foreground mt-2">{selectedVendor.description}</p>

              <Separator />

              <div>
                <h4 className="text-sm font-semibold mb-2 flex items-center gap-1"><FiPackage size={14} /> Products</h4>
                <div className="grid grid-cols-2 gap-2">
                  {selectedVendor.products.map((p, i) => (
                    <Card key={i} className="shadow-sm">
                      <CardContent className="pt-3 pb-3 space-y-1">
                        <div className="w-full h-16 rounded bg-secondary/50 flex items-center justify-center text-xs text-muted-foreground">Product Image</div>
                        <p className="text-xs font-semibold">{p.name}</p>
                        <p className="text-[10px] text-muted-foreground">MOQ: {p.moq}</p>
                        <p className="text-[10px] text-accent font-medium">{p.price}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              <Separator />

              <div className="flex gap-2">
                <Button className="flex-1 font-semibold" style={{ backgroundColor: '#39FF14', color: '#0a0a0a' }} onClick={() => onOpenMessages(selectedVendor.id)}>
                  <FiSend className="mr-2" size={14} /> Request Deal
                </Button>
                <Button variant="secondary" className="flex-1" onClick={() => { setShowInquiry(true); setInquiryResult(null) }}>
                  Draft Inquiry
                </Button>
              </div>

              {/* Draft Inquiry Panel */}
              {showInquiry && (
                <Card className="border-accent/30 bg-accent/5">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center justify-between">
                      AI Deal Inquiry
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => setShowInquiry(false)}><FiX size={14} /></Button>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {!inquiryResult && (
                      <>
                        <div className="space-y-2">
                          <Label className="text-xs">Products of Interest</Label>
                          <Input placeholder="e.g. Premium CO2 Extract" value={inquiryForm.products} onChange={e => setInquiryForm(prev => ({ ...prev, products: e.target.value }))} className="text-sm" />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <Label className="text-xs">Quantity</Label>
                            <Input placeholder="e.g. 500 units" value={inquiryForm.quantity} onChange={e => setInquiryForm(prev => ({ ...prev, quantity: e.target.value }))} className="text-sm" />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Timeline</Label>
                            <Input placeholder="e.g. 2 weeks" value={inquiryForm.timeline} onChange={e => setInquiryForm(prev => ({ ...prev, timeline: e.target.value }))} className="text-sm" />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Budget Range</Label>
                          <Input placeholder="e.g. $5,000 - $10,000" value={inquiryForm.budget} onChange={e => setInquiryForm(prev => ({ ...prev, budget: e.target.value }))} className="text-sm" />
                        </div>
                        <Button className="w-full" onClick={handleDraftInquiry} disabled={inquiryLoading} style={{ backgroundColor: '#39FF14', color: '#0a0a0a' }}>
                          {inquiryLoading ? <><FiLoader className="mr-2 animate-spin" size={14} /> Generating...</> : 'Generate Inquiry'}
                        </Button>
                        {inquiryError && <p className="text-xs text-destructive">{inquiryError}</p>}
                      </>
                    )}

                    {inquiryResult && (
                      <div className="space-y-3">
                        <p className="text-xs text-muted-foreground">{inquiryResult.summary ?? ''}</p>
                        <Tabs defaultValue="0">
                          <TabsList className="w-full">
                            {Array.isArray(inquiryResult.inquiry_messages) && inquiryResult.inquiry_messages.map((m, i) => (
                              <TabsTrigger key={i} value={String(i)} className="text-xs flex-1">{m?.tone ?? `Option ${i + 1}`}</TabsTrigger>
                            ))}
                          </TabsList>
                          {Array.isArray(inquiryResult.inquiry_messages) && inquiryResult.inquiry_messages.map((m, i) => (
                            <TabsContent key={i} value={String(i)} className="space-y-2">
                              <p className="text-xs font-semibold">Subject: {m?.subject ?? ''}</p>
                              <div className="bg-secondary/50 rounded-lg p-3 text-xs whitespace-pre-wrap">{m?.message ?? ''}</div>
                              <div className="flex gap-2">
                                <Button size="sm" variant="outline" className="text-xs" onClick={() => handleCopy(m?.message ?? '', i)}>
                                  {copiedIdx === i ? <><FiCheck size={12} className="mr-1" /> Copied</> : <><FiCopy size={12} className="mr-1" /> Copy</>}
                                </Button>
                                <Button size="sm" className="text-xs" onClick={() => onOpenMessages(selectedVendor.id)}>
                                  <FiSend size={12} className="mr-1" /> Send
                                </Button>
                              </div>
                            </TabsContent>
                          ))}
                        </Tabs>
                        {Array.isArray(inquiryResult.negotiation_tips) && inquiryResult.negotiation_tips.length > 0 && (
                          <div>
                            <p className="text-xs font-semibold mb-1">Negotiation Tips</p>
                            <ul className="space-y-1">
                              {inquiryResult.negotiation_tips.map((tip, i) => (
                                <li key={i} className="text-xs text-muted-foreground flex items-start gap-1">
                                  <span className="text-accent mt-0.5">-</span> {tip}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {Array.isArray(inquiryResult.follow_up_questions) && inquiryResult.follow_up_questions.length > 0 && (
                          <div>
                            <p className="text-xs font-semibold mb-1">Follow-up Questions</p>
                            <ul className="space-y-1">
                              {inquiryResult.follow_up_questions.map((q, i) => (
                                <li key={i} className="text-xs text-muted-foreground flex items-start gap-1">
                                  <span className="text-accent mt-0.5">?</span> {q}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        <Button variant="outline" size="sm" className="w-full text-xs" onClick={() => setInquiryResult(null)}>Generate Another</Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
