'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { uploadFiles } from '@/lib/aiAgent'
import { FiMessageSquare, FiEye, FiInbox, FiArrowRight, FiCheckCircle, FiClock, FiUpload, FiShield, FiTrendingUp, FiStar, FiUsers, FiAlertTriangle, FiBookmark } from 'react-icons/fi'

interface HomeSectionProps {
  role: string
  showSample: boolean
  onNavigate: (tab: string, vendorId?: string) => void
}

const MOCK_VENDORS = [
  { id: 'v1', name: 'GreenLeaf Extracts', industry: 'Cannabis', tier: 'DOMINANT', verified: true },
  { id: 'v2', name: 'MycoPure Labs', industry: 'Mycology', tier: 'GROWTH', verified: true },
  { id: 'v3', name: 'Heritage Hemp Co', industry: 'Cannabis', tier: 'LEGACY', verified: true },
  { id: 'v4', name: 'Spore Sciences', industry: 'Mycology', tier: 'SEED', verified: true },
  { id: 'v5', name: 'TerraGrow Organics', industry: 'Cannabis', tier: 'GROWTH', verified: true },
]

const MOCK_ACTIVITY = [
  { id: 1, text: 'New inquiry from BulkBuy Corp for GreenLeaf Extracts', time: '2 min ago', type: 'inquiry' },
  { id: 2, text: 'MycoPure Labs updated their booth', time: '15 min ago', type: 'update' },
  { id: 3, text: 'Heritage Hemp Co verified successfully', time: '1 hr ago', type: 'verified' },
  { id: 4, text: 'New message from Spore Sciences', time: '3 hr ago', type: 'message' },
]

const TIER_COLORS: Record<string, string> = {
  SEED: 'bg-emerald-900/50 text-emerald-400 border-emerald-700',
  GROWTH: 'bg-blue-900/50 text-blue-400 border-blue-700',
  DOMINANT: 'bg-purple-900/50 text-purple-400 border-purple-700',
  LEGACY: 'bg-amber-900/50 text-amber-400 border-amber-700',
}

// Onboarding sub-component
function OnboardingWizard({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState({
    companyName: '', industry: '', businessType: '', licenseNumber: '', address: '', hasLicense: false
  })
  const [uploading, setUploading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<Record<string, string>>({})

  const handleFileUpload = async (docType: string, file: File) => {
    setUploading(true)
    setUploadStatus(prev => ({ ...prev, [docType]: 'Uploading...' }))
    try {
      await uploadFiles(file)
      setUploadStatus(prev => ({ ...prev, [docType]: 'Uploaded' }))
    } catch {
      setUploadStatus(prev => ({ ...prev, [docType]: 'Failed' }))
    }
    setUploading(false)
  }

  return (
    <Card className="shadow-md border-border">
      <CardHeader>
        <CardTitle className="text-lg font-bold tracking-tight">Vendor Onboarding</CardTitle>
        <CardDescription>Complete your profile to get verified</CardDescription>
        <Progress value={(step / 3) * 100} className="mt-2 h-2" />
        <p className="text-xs text-muted-foreground mt-1">Step {step} of 3</p>
      </CardHeader>
      <CardContent className="space-y-4">
        {step === 1 && (
          <>
            <div className="space-y-2">
              <Label>Company Name</Label>
              <Input placeholder="Enter company name" value={formData.companyName} onChange={e => setFormData(prev => ({ ...prev, companyName: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>Industry</Label>
              <Select value={formData.industry} onValueChange={v => setFormData(prev => ({ ...prev, industry: v }))}>
                <SelectTrigger><SelectValue placeholder="Select industry" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="cannabis">Cannabis</SelectItem>
                  <SelectItem value="mycology">Mycology</SelectItem>
                  <SelectItem value="counterculture">Counterculture</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Business Type</Label>
              <Input placeholder="e.g. Manufacturer, Distributor" value={formData.businessType} onChange={e => setFormData(prev => ({ ...prev, businessType: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>License Number</Label>
              <Input placeholder="License #" value={formData.licenseNumber} onChange={e => setFormData(prev => ({ ...prev, licenseNumber: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>Business Address</Label>
              <Input placeholder="Full address" value={formData.address} onChange={e => setFormData(prev => ({ ...prev, address: e.target.value }))} />
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={formData.hasLicense} onCheckedChange={v => setFormData(prev => ({ ...prev, hasLicense: v }))} />
              <Label className="text-sm">I have a valid business license</Label>
            </div>
            <Button className="w-full" onClick={() => setStep(2)}>Continue <FiArrowRight className="ml-2" /></Button>
          </>
        )}
        {step === 2 && (
          <>
            <p className="text-sm text-muted-foreground">Upload required documents for verification</p>
            {['Business Registration', 'License Document', 'Government ID'].map(docType => (
              <div key={docType} className="border border-border rounded-lg p-4 space-y-2">
                <Label className="text-sm font-medium">{docType}</Label>
                <div className="flex items-center gap-2">
                  <Input type="file" className="text-xs" onChange={e => {
                    const f = e.target.files?.[0]
                    if (f) handleFileUpload(docType, f)
                  }} disabled={uploading} />
                  {uploadStatus[docType] && (
                    <Badge variant={uploadStatus[docType] === 'Uploaded' ? 'default' : 'secondary'} className="text-xs">{uploadStatus[docType]}</Badge>
                  )}
                </div>
              </div>
            ))}
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(1)} className="flex-1">Back</Button>
              <Button onClick={() => setStep(3)} className="flex-1">Continue <FiArrowRight className="ml-2" /></Button>
            </div>
          </>
        )}
        {step === 3 && (
          <>
            <div className="border border-border rounded-lg p-4 space-y-2 bg-secondary/30">
              <h4 className="font-semibold text-sm">Review Your Details</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <span className="text-muted-foreground">Company:</span><span>{formData.companyName || '--'}</span>
                <span className="text-muted-foreground">Industry:</span><span>{formData.industry || '--'}</span>
                <span className="text-muted-foreground">Type:</span><span>{formData.businessType || '--'}</span>
                <span className="text-muted-foreground">License:</span><span>{formData.licenseNumber || '--'}</span>
                <span className="text-muted-foreground">Address:</span><span>{formData.address || '--'}</span>
              </div>
              <Separator className="my-2" />
              <div className="text-sm">
                <span className="text-muted-foreground">Documents: </span>
                {Object.entries(uploadStatus).filter(([, s]) => s === 'Uploaded').length} uploaded
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(2)} className="flex-1">Back</Button>
              <Button onClick={onComplete} className="flex-1" style={{ backgroundColor: '#39FF14', color: '#0a0a0a' }}>Submit Application</Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}

export default function HomeSection({ role, showSample, onNavigate }: HomeSectionProps) {
  const [showOnboarding, setShowOnboarding] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const statsVendor = showSample ? { views: 1284, inquiries: 23, messages: 8 } : { views: 0, inquiries: 0, messages: 0 }
  const statsBuyer = showSample ? { saved: 12, inquiries: 5, recommended: 8 } : { saved: 0, inquiries: 0, recommended: 0 }
  const statsAdmin = showSample ? { pending: 7, total: 142, flagged: 3 } : { pending: 0, total: 0, flagged: 0 }

  return (
    <ScrollArea className="h-full">
      <div className="p-4 pb-24 space-y-4">
        {/* Welcome Banner */}
        <Card className="shadow-md border-border bg-gradient-to-br from-secondary to-card">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold tracking-tight leading-relaxed">Welcome to hG Verified</h2>
                <p className="text-sm text-muted-foreground">Your trusted B2B trade network</p>
              </div>
              <Badge className={`${role === 'admin' ? 'bg-red-900/50 text-red-400 border-red-700' : 'bg-accent/20 text-accent border-accent/50'} border`}>
                {role.charAt(0).toUpperCase() + role.slice(1)}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Role-specific stats */}
        {role === 'vendor' && (
          <div className="grid grid-cols-3 gap-3">
            <Card className="shadow-md"><CardContent className="pt-4 text-center">
              <FiEye className="mx-auto mb-1 text-muted-foreground" size={18} />
              <p className="text-xl font-bold">{statsVendor.views}</p>
              <p className="text-xs text-muted-foreground">Booth Views</p>
            </CardContent></Card>
            <Card className="shadow-md"><CardContent className="pt-4 text-center">
              <FiInbox className="mx-auto mb-1 text-muted-foreground" size={18} />
              <p className="text-xl font-bold">{statsVendor.inquiries}</p>
              <p className="text-xs text-muted-foreground">Inquiries</p>
            </CardContent></Card>
            <Card className="shadow-md"><CardContent className="pt-4 text-center">
              <FiMessageSquare className="mx-auto mb-1 text-muted-foreground" size={18} />
              <p className="text-xl font-bold">{statsVendor.messages}</p>
              <p className="text-xs text-muted-foreground">Messages</p>
            </CardContent></Card>
          </div>
        )}

        {role === 'buyer' && (
          <div className="grid grid-cols-3 gap-3">
            <Card className="shadow-md"><CardContent className="pt-4 text-center">
              <FiBookmark className="mx-auto mb-1 text-muted-foreground" size={18} />
              <p className="text-xl font-bold">{statsBuyer.saved}</p>
              <p className="text-xs text-muted-foreground">Saved</p>
            </CardContent></Card>
            <Card className="shadow-md"><CardContent className="pt-4 text-center">
              <FiInbox className="mx-auto mb-1 text-muted-foreground" size={18} />
              <p className="text-xl font-bold">{statsBuyer.inquiries}</p>
              <p className="text-xs text-muted-foreground">Inquiries</p>
            </CardContent></Card>
            <Card className="shadow-md"><CardContent className="pt-4 text-center">
              <FiStar className="mx-auto mb-1 text-muted-foreground" size={18} />
              <p className="text-xl font-bold">{statsBuyer.recommended}</p>
              <p className="text-xs text-muted-foreground">Recommended</p>
            </CardContent></Card>
          </div>
        )}

        {role === 'admin' && (
          <div className="grid grid-cols-3 gap-3">
            <Card className="shadow-md"><CardContent className="pt-4 text-center">
              <FiClock className="mx-auto mb-1 text-amber-400" size={18} />
              <p className="text-xl font-bold text-amber-400">{statsAdmin.pending}</p>
              <p className="text-xs text-muted-foreground">Pending</p>
            </CardContent></Card>
            <Card className="shadow-md"><CardContent className="pt-4 text-center">
              <FiUsers className="mx-auto mb-1 text-muted-foreground" size={18} />
              <p className="text-xl font-bold">{statsAdmin.total}</p>
              <p className="text-xs text-muted-foreground">Vendors</p>
            </CardContent></Card>
            <Card className="shadow-md"><CardContent className="pt-4 text-center">
              <FiAlertTriangle className="mx-auto mb-1 text-red-400" size={18} />
              <p className="text-xl font-bold text-red-400">{statsAdmin.flagged}</p>
              <p className="text-xs text-muted-foreground">Flagged</p>
            </CardContent></Card>
          </div>
        )}

        {role === 'investor' && (
          <div className="grid grid-cols-3 gap-3">
            <Card className="shadow-md"><CardContent className="pt-4 text-center">
              <FiTrendingUp className="mx-auto mb-1 text-muted-foreground" size={18} />
              <p className="text-xl font-bold">{showSample ? 5 : 0}</p>
              <p className="text-xs text-muted-foreground">Active</p>
            </CardContent></Card>
            <Card className="shadow-md"><CardContent className="pt-4 text-center">
              <FiStar className="mx-auto mb-1 text-muted-foreground" size={18} />
              <p className="text-xl font-bold">{showSample ? 18 : 0}</p>
              <p className="text-xs text-muted-foreground">Pipeline</p>
            </CardContent></Card>
            <Card className="shadow-md"><CardContent className="pt-4 text-center">
              <FiInbox className="mx-auto mb-1 text-muted-foreground" size={18} />
              <p className="text-xl font-bold">{showSample ? 3 : 0}</p>
              <p className="text-xs text-muted-foreground">Requests</p>
            </CardContent></Card>
          </div>
        )}

        {/* Vendor onboarding prompt */}
        {role === 'vendor' && !submitted && !showOnboarding && (
          <Card className="shadow-md border-accent/30 bg-accent/5">
            <CardContent className="pt-4 flex items-center justify-between">
              <div>
                <p className="font-semibold text-sm">Complete Your Booth</p>
                <p className="text-xs text-muted-foreground">Set up your vendor profile and get verified</p>
              </div>
              <Button size="sm" onClick={() => setShowOnboarding(true)} style={{ backgroundColor: '#39FF14', color: '#0a0a0a' }}>
                Get Started <FiArrowRight className="ml-1" />
              </Button>
            </CardContent>
          </Card>
        )}

        {showOnboarding && !submitted && (
          <OnboardingWizard onComplete={() => { setSubmitted(true); setShowOnboarding(false) }} />
        )}

        {submitted && (
          <Card className="shadow-md border-accent/30">
            <CardContent className="pt-4 text-center space-y-2">
              <FiCheckCircle className="mx-auto text-accent" size={32} />
              <p className="font-semibold text-sm">Application Submitted</p>
              <p className="text-xs text-muted-foreground">Your verification is pending admin review</p>
              <Badge variant="secondary" className="text-xs"><FiClock className="mr-1 inline" size={12} /> Pending Verification</Badge>
            </CardContent>
          </Card>
        )}

        {/* Featured Vendors */}
        <div>
          <h3 className="text-sm font-semibold mb-2 tracking-tight">Featured Verified Vendors</h3>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {(showSample ? MOCK_VENDORS : []).map(v => (
              <Card key={v.id} className="shadow-md min-w-[160px] flex-shrink-0 cursor-pointer hover:border-accent/50 transition-colors" onClick={() => onNavigate('discover', v.id)}>
                <CardContent className="pt-4 space-y-2">
                  <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center text-lg font-bold">{v.name.charAt(0)}</div>
                  <p className="text-sm font-semibold truncate">{v.name}</p>
                  <div className="flex items-center gap-1">
                    <Badge variant="outline" className="text-[10px] px-1">{v.industry}</Badge>
                    <Badge className={`text-[10px] px-1 border ${TIER_COLORS[v.tier] ?? ''}`}>{v.tier}</Badge>
                  </div>
                  {v.verified && <div className="flex items-center gap-1 text-accent text-xs"><FiShield size={10} /> Verified</div>}
                </CardContent>
              </Card>
            ))}
            {!showSample && <div className="min-w-[160px] flex items-center justify-center text-sm text-muted-foreground">Enable sample data to preview</div>}
          </div>
        </div>

        {/* Recent Activity */}
        <Card className="shadow-md">
          <CardHeader className="pb-2"><CardTitle className="text-sm font-semibold">Recent Activity</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {showSample ? MOCK_ACTIVITY.map(a => (
              <div key={a.id} className="flex items-start gap-3 py-2 border-b border-border last:border-0">
                <div className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${a.type === 'verified' ? 'bg-accent' : a.type === 'inquiry' ? 'bg-blue-400' : a.type === 'message' ? 'bg-purple-400' : 'bg-muted-foreground'}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate">{a.text}</p>
                  <p className="text-xs text-muted-foreground">{a.time}</p>
                </div>
              </div>
            )) : (
              <p className="text-sm text-muted-foreground py-4 text-center">No recent activity</p>
            )}
          </CardContent>
        </Card>
      </div>
    </ScrollArea>
  )
}
