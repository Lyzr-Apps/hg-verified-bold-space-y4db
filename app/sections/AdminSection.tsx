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
import { Progress } from '@/components/ui/progress'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { callAIAgent } from '@/lib/aiAgent'
import { uploadFiles } from '@/lib/aiAgent'
import { FiShield, FiLoader, FiAlertTriangle, FiCheckCircle, FiXCircle, FiInfo, FiFileText, FiPlus, FiTrash2, FiEdit2, FiZap, FiImage, FiTag, FiStar, FiEye } from 'react-icons/fi'

interface AdminSectionProps {
  showSample: boolean
  activeSubTab: 'verification' | 'booth-editor'
}

const VERIFICATION_AGENT_ID = '69a375fa5d446100f182a96b'
const BOOTH_AGENT_ID = '69a375fac09292a31f7070ad'

interface VerificationResponse {
  document_summary?: Array<{ document_type?: string; status?: string; key_details?: string }>
  consistency_check?: { is_consistent?: boolean; details?: string }
  missing_items?: string[]
  red_flags?: string[]
  recommendation?: { status?: string; reasoning?: string }
}

interface BoothOptimizerResponse {
  overall_score?: { total?: number; presentation?: number; product_quality?: number; seo_readiness?: number; compliance?: number }
  suggestions?: Array<{ priority?: string; category?: string; suggestion?: string; impact?: string }>
  seo_keywords?: string[]
  summary?: string
}

const MOCK_APPLICATIONS = [
  { id: 'a1', name: 'CannaWholesale Inc', date: '2024-01-15', docs: ['Business Registration', 'Cannabis License', 'Government ID'], status: 'pending', industry: 'Cannabis' },
  { id: 'a2', name: 'ShroomTech Labs', date: '2024-01-14', docs: ['Business Registration', 'Research Permit'], status: 'pending', industry: 'Mycology' },
  { id: 'a3', name: 'Pacific Pipes Co', date: '2024-01-13', docs: ['Business Registration', 'Government ID'], status: 'pending', industry: 'Counterculture' },
  { id: 'a4', name: 'BioGrow Solutions', date: '2024-01-12', docs: ['Business Registration', 'Cannabis License', 'Government ID', 'Compliance Cert'], status: 'pending', industry: 'Cannabis' },
  { id: 'a5', name: 'FungiFirst Supply', date: '2024-01-11', docs: ['Business Registration'], status: 'pending', industry: 'Mycology' },
]

function VerificationPanel({ showSample }: { showSample: boolean }) {
  const [applications, setApplications] = useState(MOCK_APPLICATIONS)
  const [selectedApp, setSelectedApp] = useState<string | null>(null)
  const [reviewLoading, setReviewLoading] = useState(false)
  const [reviewResult, setReviewResult] = useState<VerificationResponse | null>(null)
  const [reviewError, setReviewError] = useState('')

  const app = applications.find(a => a.id === selectedApp)

  const handleAIReview = async () => {
    if (!app) return
    setReviewLoading(true)
    setReviewError('')
    setReviewResult(null)
    const msg = `Review vendor application for "${app.name}" in the ${app.industry} industry. Documents submitted: ${app.docs.join(', ')}. Submission date: ${app.date}. Please analyze the documents, check for consistency, identify missing items and red flags, and provide a verification recommendation.`
    try {
      const result = await callAIAgent(msg, VERIFICATION_AGENT_ID)
      if (result.success) {
        let data = result?.response?.result
        if (typeof data === 'string') { try { data = JSON.parse(data) } catch { /* ok */ } }
        setReviewResult(data as VerificationResponse)
      } else {
        setReviewError(result?.error ?? 'Failed to get AI review')
      }
    } catch (e: unknown) {
      setReviewError(e instanceof Error ? e.message : 'Unknown error')
    }
    setReviewLoading(false)
  }

  const handleAction = (appId: string, action: string) => {
    setApplications(prev => prev.map(a => a.id === appId ? { ...a, status: action } : a))
    setSelectedApp(null)
    setReviewResult(null)
  }

  const statusBadge = (status: string) => {
    if (status === 'approved') return <Badge className="bg-emerald-900/50 text-emerald-400 border border-emerald-700 text-[10px]">Approved</Badge>
    if (status === 'rejected') return <Badge className="bg-red-900/50 text-red-400 border border-red-700 text-[10px]">Rejected</Badge>
    if (status === 'info_requested') return <Badge className="bg-amber-900/50 text-amber-400 border border-amber-700 text-[10px]">Info Requested</Badge>
    return <Badge className="bg-amber-900/50 text-amber-400 border border-amber-700 text-[10px]">Pending</Badge>
  }

  const recBadge = (status?: string) => {
    if (status === 'APPROVE') return <Badge className="bg-emerald-900/50 text-emerald-400 border border-emerald-700">APPROVE</Badge>
    if (status === 'REJECT') return <Badge className="bg-red-900/50 text-red-400 border border-red-700">REJECT</Badge>
    return <Badge className="bg-amber-900/50 text-amber-400 border border-amber-700">NEEDS MORE INFO</Badge>
  }

  const displayApps = showSample ? applications : []

  return (
    <ScrollArea className="h-full">
      <div className="p-4 pb-24 space-y-4">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <Card className="shadow-md"><CardContent className="pt-4 text-center">
            <p className="text-xl font-bold text-amber-400">{showSample ? displayApps.filter(a => a.status === 'pending').length : 0}</p>
            <p className="text-xs text-muted-foreground">Pending</p>
          </CardContent></Card>
          <Card className="shadow-md"><CardContent className="pt-4 text-center">
            <p className="text-xl font-bold text-emerald-400">{showSample ? displayApps.filter(a => a.status === 'approved').length : 0}</p>
            <p className="text-xs text-muted-foreground">Approved</p>
          </CardContent></Card>
          <Card className="shadow-md"><CardContent className="pt-4 text-center">
            <p className="text-xl font-bold text-red-400">{showSample ? displayApps.filter(a => a.status === 'rejected').length : 0}</p>
            <p className="text-xs text-muted-foreground">Rejected</p>
          </CardContent></Card>
        </div>

        <h3 className="text-sm font-semibold">Verification Queue</h3>
        {displayApps.length > 0 ? displayApps.map(a => (
          <Card key={a.id} className="shadow-md cursor-pointer hover:border-accent/50 transition-colors" onClick={() => { setSelectedApp(a.id); setReviewResult(null) }}>
            <CardContent className="pt-4 space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">{a.name}</p>
                {statusBadge(a.status)}
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Badge variant="outline" className="text-[10px]">{a.industry}</Badge>
                <span>Submitted: {a.date}</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {a.docs.map((d, i) => (
                  <Badge key={i} variant="secondary" className="text-[10px]"><FiFileText size={8} className="mr-0.5" />{d}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )) : (
          <div className="text-center py-8 text-sm text-muted-foreground">Enable sample data to preview verification queue</div>
        )}

        {/* Application Detail Dialog */}
        <Dialog open={!!selectedApp} onOpenChange={open => { if (!open) { setSelectedApp(null); setReviewResult(null) } }}>
          <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto bg-card">
            {app && (
              <>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <FiShield className="text-accent" size={16} />
                    {app.name}
                  </DialogTitle>
                </DialogHeader>

                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <Badge variant="outline" className="text-xs">{app.industry}</Badge>
                    <span className="text-xs text-muted-foreground">Submitted: {app.date}</span>
                    {statusBadge(app.status)}
                  </div>

                  <div>
                    <p className="text-xs font-semibold mb-1">Documents Submitted</p>
                    <div className="flex flex-wrap gap-1">
                      {app.docs.map((d, i) => (
                        <Badge key={i} variant="secondary" className="text-xs"><FiFileText size={10} className="mr-1" />{d}</Badge>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  <Button className="w-full" onClick={handleAIReview} disabled={reviewLoading} style={{ backgroundColor: '#39FF14', color: '#0a0a0a' }}>
                    {reviewLoading ? <><FiLoader className="mr-2 animate-spin" size={14} /> Running AI Review...</> : <><FiZap className="mr-2" size={14} /> AI Review</>}
                  </Button>
                  {reviewError && <p className="text-xs text-destructive">{reviewError}</p>}

                  {reviewResult && (
                    <div className="space-y-3">
                      {/* Document Summary */}
                      {Array.isArray(reviewResult.document_summary) && reviewResult.document_summary.length > 0 && (
                        <Card className="shadow-sm">
                          <CardHeader className="pb-2"><CardTitle className="text-xs">Document Summary</CardTitle></CardHeader>
                          <CardContent className="space-y-2">
                            {reviewResult.document_summary.map((doc, i) => (
                              <div key={i} className="flex items-start gap-2 py-1 border-b border-border last:border-0">
                                <FiFileText size={12} className="mt-0.5 text-muted-foreground flex-shrink-0" />
                                <div className="flex-1">
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs font-semibold">{doc?.document_type ?? 'Unknown'}</span>
                                    <Badge variant="outline" className="text-[10px]">{doc?.status ?? 'N/A'}</Badge>
                                  </div>
                                  <p className="text-[10px] text-muted-foreground mt-0.5">{doc?.key_details ?? ''}</p>
                                </div>
                              </div>
                            ))}
                          </CardContent>
                        </Card>
                      )}

                      {/* Consistency Check */}
                      <Card className="shadow-sm">
                        <CardContent className="pt-4">
                          <div className="flex items-center gap-2 mb-1">
                            {reviewResult.consistency_check?.is_consistent ? <FiCheckCircle className="text-emerald-400" size={14} /> : <FiAlertTriangle className="text-amber-400" size={14} />}
                            <span className="text-xs font-semibold">Consistency: {reviewResult.consistency_check?.is_consistent ? 'Pass' : 'Issues Found'}</span>
                          </div>
                          <p className="text-[10px] text-muted-foreground">{reviewResult.consistency_check?.details ?? ''}</p>
                        </CardContent>
                      </Card>

                      {/* Missing Items */}
                      {Array.isArray(reviewResult.missing_items) && reviewResult.missing_items.length > 0 && (
                        <Card className="shadow-sm border-amber-700/30">
                          <CardContent className="pt-4">
                            <p className="text-xs font-semibold mb-1 flex items-center gap-1"><FiInfo className="text-amber-400" size={12} /> Missing Items</p>
                            <ul className="space-y-1">
                              {reviewResult.missing_items.map((item, i) => (
                                <li key={i} className="text-xs text-muted-foreground flex items-start gap-1"><span className="text-amber-400">-</span> {item}</li>
                              ))}
                            </ul>
                          </CardContent>
                        </Card>
                      )}

                      {/* Red Flags */}
                      {Array.isArray(reviewResult.red_flags) && reviewResult.red_flags.length > 0 && (
                        <Card className="shadow-sm border-red-700/30">
                          <CardContent className="pt-4">
                            <p className="text-xs font-semibold mb-1 flex items-center gap-1"><FiAlertTriangle className="text-red-400" size={12} /> Red Flags</p>
                            <ul className="space-y-1">
                              {reviewResult.red_flags.map((flag, i) => (
                                <li key={i} className="text-xs text-red-400/80 flex items-start gap-1"><span className="text-red-400">!</span> {flag}</li>
                              ))}
                            </ul>
                          </CardContent>
                        </Card>
                      )}

                      {/* Recommendation */}
                      <Card className="shadow-sm border-accent/30 bg-accent/5">
                        <CardContent className="pt-4 space-y-2">
                          <div className="flex items-center justify-between">
                            <p className="text-xs font-semibold">Recommendation</p>
                            {recBadge(reviewResult.recommendation?.status)}
                          </div>
                          <p className="text-xs text-muted-foreground">{reviewResult.recommendation?.reasoning ?? ''}</p>
                        </CardContent>
                      </Card>
                    </div>
                  )}

                  <Separator />

                  {/* Manual Action Buttons */}
                  {app.status === 'pending' && (
                    <div className="flex gap-2">
                      <Button size="sm" className="flex-1 text-xs bg-emerald-700 hover:bg-emerald-600" onClick={() => handleAction(app.id, 'approved')}>
                        <FiCheckCircle className="mr-1" size={12} /> Approve
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1 text-xs" onClick={() => handleAction(app.id, 'info_requested')}>
                        <FiInfo className="mr-1" size={12} /> Request Info
                      </Button>
                      <Button size="sm" variant="destructive" className="flex-1 text-xs" onClick={() => handleAction(app.id, 'rejected')}>
                        <FiXCircle className="mr-1" size={12} /> Reject
                      </Button>
                    </div>
                  )}
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </ScrollArea>
  )
}

interface Product {
  id: string; name: string; category: string; moq: string; priceMin: string; priceMax: string; description: string
}

function BoothEditorPanel({ showSample }: { showSample: boolean }) {
  const [products, setProducts] = useState<Product[]>(showSample ? [
    { id: 'p1', name: 'Premium CO2 Extract', category: 'Concentrates', moq: '100', priceMin: '45', priceMax: '65', description: 'High-purity CO2 extracted concentrate with full COA.' },
    { id: 'p2', name: 'Full Spectrum Tincture', category: 'Tinctures', moq: '50', priceMin: '30', priceMax: '50', description: 'Organic full spectrum hemp tincture.' },
  ] : [])
  const [showProductDialog, setShowProductDialog] = useState(false)
  const [editProduct, setEditProduct] = useState<Product | null>(null)
  const [productForm, setProductForm] = useState({ name: '', category: '', moq: '', priceMin: '', priceMax: '', description: '' })
  const [shippingRegions, setShippingRegions] = useState<Set<string>>(new Set(showSample ? ['California', 'Colorado'] : []))
  const [optimizeLoading, setOptimizeLoading] = useState(false)
  const [optimizeResult, setOptimizeResult] = useState<BoothOptimizerResponse | null>(null)
  const [optimizeError, setOptimizeError] = useState('')
  const [previewMode, setPreviewMode] = useState(false)

  const regions = ['California', 'Colorado', 'Pacific Northwest', 'Northeast', 'Southeast', 'Midwest', 'Southwest']

  const handleSaveProduct = () => {
    if (!productForm.name) return
    if (editProduct) {
      setProducts(prev => prev.map(p => p.id === editProduct.id ? { ...editProduct, ...productForm } : p))
    } else {
      setProducts(prev => [...prev, { id: `p-${Date.now()}`, ...productForm }])
    }
    setShowProductDialog(false)
    setEditProduct(null)
    setProductForm({ name: '', category: '', moq: '', priceMin: '', priceMax: '', description: '' })
  }

  const handleOptimize = async () => {
    setOptimizeLoading(true)
    setOptimizeError('')
    setOptimizeResult(null)
    const productList = products.map(p => `${p.name} (${p.category}) - MOQ: ${p.moq}, Price: $${p.priceMin}-$${p.priceMax}. ${p.description}`).join('\n')
    const msg = `Analyze this vendor booth for the hG Verified B2B Trade Network:\n\nProducts:\n${productList || 'No products listed'}\n\nShipping regions: ${Array.from(shippingRegions).join(', ') || 'None specified'}\n\nPlease score the booth on presentation, product quality, SEO readiness, and compliance. Provide actionable suggestions with priorities.`
    try {
      const result = await callAIAgent(msg, BOOTH_AGENT_ID)
      if (result.success) {
        let data = result?.response?.result
        if (typeof data === 'string') { try { data = JSON.parse(data) } catch { /* ok */ } }
        setOptimizeResult(data as BoothOptimizerResponse)
      } else {
        setOptimizeError(result?.error ?? 'Failed to optimize')
      }
    } catch (e: unknown) {
      setOptimizeError(e instanceof Error ? e.message : 'Unknown error')
    }
    setOptimizeLoading(false)
  }

  const priorityColor = (p?: string) => {
    if (p === 'High') return 'bg-red-900/50 text-red-400 border-red-700'
    if (p === 'Medium') return 'bg-amber-900/50 text-amber-400 border-amber-700'
    return 'bg-emerald-900/50 text-emerald-400 border-emerald-700'
  }

  return (
    <ScrollArea className="h-full">
      <div className="p-4 pb-24 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">Booth Editor</h3>
          <div className="flex items-center gap-2">
            <Label className="text-xs">Preview</Label>
            <Switch checked={previewMode} onCheckedChange={setPreviewMode} />
          </div>
        </div>

        {!previewMode ? (
          <>
            {/* Logo & Banner */}
            <div className="grid grid-cols-2 gap-3">
              <Card className="shadow-md"><CardContent className="pt-4 space-y-2">
                <Label className="text-xs">Logo</Label>
                <div className="w-full h-20 rounded-lg bg-secondary border-2 border-dashed border-border flex items-center justify-center text-xs text-muted-foreground cursor-pointer hover:border-accent/50 transition-colors">
                  <FiImage size={16} className="mr-1" /> Upload Logo
                </div>
              </CardContent></Card>
              <Card className="shadow-md"><CardContent className="pt-4 space-y-2">
                <Label className="text-xs">Banner</Label>
                <div className="w-full h-20 rounded-lg bg-secondary border-2 border-dashed border-border flex items-center justify-center text-xs text-muted-foreground cursor-pointer hover:border-accent/50 transition-colors">
                  <FiImage size={16} className="mr-1" /> Upload Banner
                </div>
              </CardContent></Card>
            </div>

            {/* Products */}
            <Card className="shadow-md">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm">Products ({products.length})</CardTitle>
                  <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => { setEditProduct(null); setProductForm({ name: '', category: '', moq: '', priceMin: '', priceMax: '', description: '' }); setShowProductDialog(true) }}>
                    <FiPlus size={12} className="mr-1" /> Add
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {products.length > 0 ? products.map(p => (
                  <div key={p.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <div>
                      <p className="text-xs font-semibold">{p.name}</p>
                      <p className="text-[10px] text-muted-foreground">{p.category} | MOQ: {p.moq} | ${p.priceMin}-${p.priceMax}</p>
                    </div>
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" className="h-6 w-6 p-0" onClick={() => { setEditProduct(p); setProductForm(p); setShowProductDialog(true) }}><FiEdit2 size={12} /></Button>
                      <Button size="sm" variant="ghost" className="h-6 w-6 p-0 text-destructive" onClick={() => setProducts(prev => prev.filter(x => x.id !== p.id))}><FiTrash2 size={12} /></Button>
                    </div>
                  </div>
                )) : <p className="text-xs text-muted-foreground text-center py-4">No products added yet</p>}
              </CardContent>
            </Card>

            {/* Shipping Regions */}
            <Card className="shadow-md">
              <CardHeader className="pb-2"><CardTitle className="text-sm">Shipping Regions</CardTitle></CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {regions.map(r => (
                    <Badge key={r} variant={shippingRegions.has(r) ? 'default' : 'outline'} className="cursor-pointer text-xs" onClick={() => {
                      setShippingRegions(prev => {
                        const next = new Set(prev)
                        if (next.has(r)) next.delete(r); else next.add(r)
                        return next
                      })
                    }}>{r}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Compliance */}
            <Card className="shadow-md">
              <CardHeader className="pb-2"><CardTitle className="text-sm">Compliance Documents</CardTitle></CardHeader>
              <CardContent>
                <div className="w-full h-16 rounded-lg bg-secondary border-2 border-dashed border-border flex items-center justify-center text-xs text-muted-foreground cursor-pointer hover:border-accent/50 transition-colors">
                  <FiFileText size={14} className="mr-1" /> Upload Compliance PDFs
                </div>
              </CardContent>
            </Card>

            {/* Optimize Button */}
            <Button className="w-full font-semibold" onClick={handleOptimize} disabled={optimizeLoading} style={{ backgroundColor: '#39FF14', color: '#0a0a0a' }}>
              {optimizeLoading ? <><FiLoader className="mr-2 animate-spin" size={14} /> Optimizing...</> : <><FiZap className="mr-2" size={14} /> Optimize Booth with AI</>}
            </Button>
            {optimizeError && <p className="text-xs text-destructive">{optimizeError}</p>}

            {/* Optimizer Results */}
            {optimizeResult && (
              <Card className="shadow-md border-accent/30 bg-accent/5">
                <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-1"><FiStar className="text-accent" size={14} /> Optimization Results</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-xs text-muted-foreground">{optimizeResult.summary ?? ''}</p>
                  {/* Scores */}
                  <div className="grid grid-cols-5 gap-2">
                    {[
                      { label: 'Total', value: optimizeResult.overall_score?.total },
                      { label: 'Present.', value: optimizeResult.overall_score?.presentation },
                      { label: 'Quality', value: optimizeResult.overall_score?.product_quality },
                      { label: 'SEO', value: optimizeResult.overall_score?.seo_readiness },
                      { label: 'Comply', value: optimizeResult.overall_score?.compliance },
                    ].map((s, i) => (
                      <div key={i} className="text-center">
                        <div className="text-lg font-bold text-accent">{s.value ?? '-'}</div>
                        <p className="text-[10px] text-muted-foreground">{s.label}</p>
                      </div>
                    ))}
                  </div>

                  {/* Suggestions */}
                  {Array.isArray(optimizeResult.suggestions) && optimizeResult.suggestions.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold">Suggestions</p>
                      {optimizeResult.suggestions.map((s, i) => (
                        <div key={i} className="border border-border rounded-lg p-2 space-y-1">
                          <div className="flex items-center gap-2">
                            <Badge className={`text-[10px] border ${priorityColor(s?.priority)}`}>{s?.priority ?? 'N/A'}</Badge>
                            <Badge variant="outline" className="text-[10px]">{s?.category ?? ''}</Badge>
                          </div>
                          <p className="text-xs">{s?.suggestion ?? ''}</p>
                          <p className="text-[10px] text-muted-foreground">Impact: {s?.impact ?? ''}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* SEO Keywords */}
                  {Array.isArray(optimizeResult.seo_keywords) && optimizeResult.seo_keywords.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold mb-1">SEO Keywords</p>
                      <div className="flex flex-wrap gap-1">
                        {optimizeResult.seo_keywords.map((kw, i) => (
                          <Badge key={i} variant="secondary" className="text-[10px]"><FiTag size={8} className="mr-0.5" />{kw}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </>
        ) : (
          /* Preview Mode */
          <Card className="shadow-md">
            <CardContent className="pt-4 space-y-4">
              <div className="w-full h-28 rounded-lg bg-secondary flex items-center justify-center text-sm text-muted-foreground">Banner Preview</div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center text-lg font-bold">V</div>
                <div>
                  <p className="text-sm font-bold">Your Vendor Name</p>
                  <div className="flex items-center gap-1">
                    <FiShield className="text-accent" size={10} />
                    <span className="text-[10px] text-accent">Verified</span>
                  </div>
                </div>
              </div>
              <Separator />
              <div className="grid grid-cols-2 gap-2">
                {products.map(p => (
                  <Card key={p.id} className="shadow-sm">
                    <CardContent className="pt-3 pb-3 space-y-1">
                      <div className="w-full h-14 rounded bg-secondary/50 flex items-center justify-center text-[10px] text-muted-foreground">Image</div>
                      <p className="text-xs font-semibold">{p.name}</p>
                      <p className="text-[10px] text-muted-foreground">MOQ: {p.moq}</p>
                      <p className="text-[10px] text-accent">${p.priceMin}-${p.priceMax}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
              {shippingRegions.size > 0 && (
                <div>
                  <p className="text-xs font-semibold mb-1">Ships to</p>
                  <div className="flex flex-wrap gap-1">
                    {Array.from(shippingRegions).map(r => <Badge key={r} variant="outline" className="text-[10px]">{r}</Badge>)}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Product Dialog */}
        <Dialog open={showProductDialog} onOpenChange={setShowProductDialog}>
          <DialogContent className="bg-card">
            <DialogHeader>
              <DialogTitle className="text-sm">{editProduct ? 'Edit Product' : 'Add Product'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1">
                <Label className="text-xs">Product Name *</Label>
                <Input placeholder="e.g. Premium Extract" value={productForm.name} onChange={e => setProductForm(prev => ({ ...prev, name: e.target.value }))} className="text-sm" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Category</Label>
                <Select value={productForm.category} onValueChange={v => setProductForm(prev => ({ ...prev, category: v }))}>
                  <SelectTrigger className="text-sm"><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Concentrates">Concentrates</SelectItem>
                    <SelectItem value="Tinctures">Tinctures</SelectItem>
                    <SelectItem value="Edibles">Edibles</SelectItem>
                    <SelectItem value="Flower">Flower</SelectItem>
                    <SelectItem value="Growing Supplies">Growing Supplies</SelectItem>
                    <SelectItem value="Spore Cultures">Spore Cultures</SelectItem>
                    <SelectItem value="Packaging">Packaging</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">MOQ</Label>
                <Input placeholder="e.g. 100 units" value={productForm.moq} onChange={e => setProductForm(prev => ({ ...prev, moq: e.target.value }))} className="text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="text-xs">Min Price ($)</Label>
                  <Input type="number" placeholder="0" value={productForm.priceMin} onChange={e => setProductForm(prev => ({ ...prev, priceMin: e.target.value }))} className="text-sm" />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Max Price ($)</Label>
                  <Input type="number" placeholder="0" value={productForm.priceMax} onChange={e => setProductForm(prev => ({ ...prev, priceMax: e.target.value }))} className="text-sm" />
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Description</Label>
                <Textarea placeholder="Product description..." value={productForm.description} onChange={e => setProductForm(prev => ({ ...prev, description: e.target.value }))} rows={3} className="text-sm" />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" size="sm" onClick={() => setShowProductDialog(false)}>Cancel</Button>
              <Button size="sm" onClick={handleSaveProduct} disabled={!productForm.name}>Save</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </ScrollArea>
  )
}

export default function AdminSection({ showSample, activeSubTab }: AdminSectionProps) {
  if (activeSubTab === 'booth-editor') {
    return <BoothEditorPanel showSample={showSample} />
  }
  return <VerificationPanel showSample={showSample} />
}
