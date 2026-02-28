'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { Switch } from '@/components/ui/switch'
import { callAIAgent } from '@/lib/aiAgent'
import { FiSend, FiPaperclip, FiLoader, FiTrendingUp, FiEye, FiInbox, FiDollarSign, FiBarChart2, FiActivity, FiClock, FiBookmark, FiArrowUp, FiCheck } from 'react-icons/fi'

interface TradeSectionProps {
  role: string
  showSample: boolean
  activeSubTab: 'messages' | 'dashboard'
  selectedVendorId?: string | null
}

const DEAL_AGENT_ID = '69a375fb3b5e8b913b82c65b'

const TIER_COLORS: Record<string, string> = {
  SEED: 'border-emerald-700 text-emerald-400',
  GROWTH: 'border-blue-700 text-blue-400',
  DOMINANT: 'border-purple-700 text-purple-400',
  LEGACY: 'border-amber-700 text-amber-400',
}

const MOCK_THREADS = [
  { id: 't1', vendorId: 'v1', name: 'GreenLeaf Extracts', lastMessage: 'Sure, we can do 500 units at $52/unit.', unread: 2, time: '2m ago' },
  { id: 't2', vendorId: 'v2', name: 'MycoPure Labs', lastMessage: 'Lab reports attached for your review.', unread: 0, time: '1h ago' },
  { id: 't3', vendorId: 'v5', name: 'Kush Valley Farms', lastMessage: 'When do you need delivery by?', unread: 1, time: '3h ago' },
  { id: 't4', vendorId: 'v6', name: 'Fungi Forward', lastMessage: 'We have a new bulk pricing tier available.', unread: 0, time: '1d ago' },
]

const MOCK_MESSAGES: Record<string, Array<{ id: string; text: string; sent: boolean; time: string }>> = {
  t1: [
    { id: 'm1', text: 'Hi, I am interested in your Premium CO2 Extract. What is your best price for 500+ units?', sent: true, time: '10:30 AM' },
    { id: 'm2', text: 'Thanks for your interest! For 500+ units, we can offer $52/unit with free shipping.', sent: false, time: '10:45 AM' },
    { id: 'm3', text: 'Sure, we can do 500 units at $52/unit.', sent: false, time: '10:46 AM' },
  ],
  t2: [
    { id: 'm4', text: 'Can you share COA reports for your Reishi Extract?', sent: true, time: '9:00 AM' },
    { id: 'm5', text: 'Lab reports attached for your review.', sent: false, time: '9:30 AM' },
  ],
  t3: [
    { id: 'm6', text: 'I need 100 lbs of Indoor Premium Flower.', sent: true, time: 'Yesterday' },
    { id: 'm7', text: 'When do you need delivery by?', sent: false, time: 'Yesterday' },
  ],
  t4: [
    { id: 'm8', text: 'Do you offer wholesale pricing on Mushroom Growing Kits?', sent: true, time: '2 days ago' },
    { id: 'm9', text: 'We have a new bulk pricing tier available.', sent: false, time: '1 day ago' },
  ],
}

const TIERS = [
  { name: 'SEED', price: 29, features: ['Basic booth', '5 products', 'Email support'] },
  { name: 'GROWTH', price: 79, features: ['Enhanced booth', '25 products', 'Priority support', 'Analytics'] },
  { name: 'DOMINANT', price: 199, features: ['Premium booth', 'Unlimited products', 'Dedicated support', 'Advanced analytics', 'Featured listing'] },
  { name: 'LEGACY', price: 499, features: ['Enterprise booth', 'Unlimited everything', 'White-glove support', 'Custom integrations', 'Top placement'] },
]

function MessagesPanel({ showSample, selectedVendorId }: { showSample: boolean; selectedVendorId?: string | null }) {
  const threads = showSample ? MOCK_THREADS : []
  const initialThread = selectedVendorId ? threads.find(t => t.vendorId === selectedVendorId)?.id ?? threads[0]?.id ?? null : threads[0]?.id ?? null
  const [activeThread, setActiveThread] = useState<string | null>(initialThread)
  const [message, setMessage] = useState('')
  const [localMessages, setLocalMessages] = useState<Record<string, Array<{ id: string; text: string; sent: boolean; time: string }>>>(MOCK_MESSAGES)
  const [draftLoading, setDraftLoading] = useState(false)
  const [draftResult, setDraftResult] = useState<string | null>(null)

  const currentMessages = showSample && activeThread ? (localMessages[activeThread] ?? []) : []
  const currentThread = threads.find(t => t.id === activeThread)

  const handleSend = () => {
    if (!message.trim() || !activeThread) return
    const newMsg = { id: `m-${Date.now()}`, text: message, sent: true, time: 'Now' }
    setLocalMessages(prev => ({ ...prev, [activeThread]: [...(prev[activeThread] ?? []), newMsg] }))
    setMessage('')
  }

  const handleDraftInquiry = async () => {
    if (!currentThread) return
    setDraftLoading(true)
    try {
      const result = await callAIAgent(`Draft a short professional follow-up inquiry to ${currentThread.name} about our ongoing deal discussion.`, DEAL_AGENT_ID)
      if (result.success) {
        let data = result?.response?.result
        if (typeof data === 'string') { try { data = JSON.parse(data) } catch { /* ok */ } }
        const msgs = Array.isArray((data as Record<string, unknown>)?.inquiry_messages) ? (data as Record<string, unknown>).inquiry_messages as Array<{ message?: string }> : []
        setDraftResult(msgs[0]?.message ?? 'Generated message not available')
      }
    } catch { /* ignore */ }
    setDraftLoading(false)
  }

  return (
    <div className="flex h-full">
      {/* Thread List */}
      <div className="w-1/3 border-r border-border">
        <ScrollArea className="h-full">
          {threads.length > 0 ? threads.map(t => (
            <div key={t.id} className={`p-3 border-b border-border cursor-pointer transition-colors ${activeThread === t.id ? 'bg-secondary/50' : 'hover:bg-secondary/30'}`} onClick={() => setActiveThread(t.id)}>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-xs font-bold flex-shrink-0">{t.name.charAt(0)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold truncate">{t.name}</p>
                    {t.unread > 0 && <span className="w-4 h-4 rounded-full bg-accent text-[10px] flex items-center justify-center text-accent-foreground font-bold flex-shrink-0">{t.unread}</span>}
                  </div>
                  <p className="text-[10px] text-muted-foreground truncate">{t.lastMessage}</p>
                  <p className="text-[10px] text-muted-foreground">{t.time}</p>
                </div>
              </div>
            </div>
          )) : (
            <div className="p-4 text-center text-xs text-muted-foreground">No conversations yet</div>
          )}
        </ScrollArea>
      </div>

      {/* Chat View */}
      <div className="flex-1 flex flex-col">
        {activeThread && currentThread ? (
          <>
            <div className="p-3 border-b border-border flex items-center justify-between">
              <p className="text-sm font-semibold">{currentThread.name}</p>
              <Button size="sm" variant="outline" className="text-xs h-7" onClick={handleDraftInquiry} disabled={draftLoading}>
                {draftLoading ? <FiLoader className="animate-spin mr-1" size={12} /> : <FiSend className="mr-1" size={12} />}
                Draft Inquiry
              </Button>
            </div>
            <ScrollArea className="flex-1 p-3">
              <div className="space-y-3">
                {currentMessages.map(m => (
                  <div key={m.id} className={`flex ${m.sent ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[75%] rounded-xl px-3 py-2 text-xs ${m.sent ? 'bg-accent text-accent-foreground' : 'bg-secondary'}`}>
                      <p>{m.text}</p>
                      <p className={`text-[10px] mt-1 ${m.sent ? 'text-accent-foreground/60' : 'text-muted-foreground'}`}>{m.time}</p>
                    </div>
                  </div>
                ))}
                {draftResult && (
                  <div className="border border-accent/30 rounded-xl p-3 bg-accent/5 space-y-2">
                    <p className="text-[10px] font-semibold text-accent">AI Draft Suggestion</p>
                    <p className="text-xs">{draftResult}</p>
                    <div className="flex gap-2">
                      <Button size="sm" className="text-xs h-6 px-2" onClick={() => { setMessage(draftResult); setDraftResult(null) }}>Use Draft</Button>
                      <Button size="sm" variant="outline" className="text-xs h-6 px-2" onClick={() => setDraftResult(null)}>Dismiss</Button>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
            <div className="p-3 border-t border-border flex gap-2">
              <Button size="sm" variant="ghost" className="h-9 w-9 p-0"><FiPaperclip size={14} /></Button>
              <Input placeholder="Type a message..." value={message} onChange={e => setMessage(e.target.value)} className="text-sm" onKeyDown={e => { if (e.key === 'Enter') handleSend() }} />
              <Button size="sm" className="h-9 px-3" onClick={handleSend} disabled={!message.trim()} style={{ backgroundColor: '#39FF14', color: '#0a0a0a' }}><FiSend size={14} /></Button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground">Select a conversation</div>
        )}
      </div>
    </div>
  )
}

function DashboardPanel({ role, showSample }: { role: string; showSample: boolean }) {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly')

  return (
    <ScrollArea className="h-full">
      <div className="p-4 pb-24 space-y-4">
        {(role === 'vendor' || role === 'buyer') && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <Card className="shadow-md"><CardContent className="pt-4">
                <FiEye className="text-muted-foreground mb-1" size={16} />
                <p className="text-2xl font-bold">{showSample ? '3,847' : '0'}</p>
                <p className="text-xs text-muted-foreground">Total Booth Views</p>
                {showSample && <p className="text-xs text-accent flex items-center gap-1"><FiArrowUp size={10} /> 12% this week</p>}
              </CardContent></Card>
              <Card className="shadow-md"><CardContent className="pt-4">
                <FiInbox className="text-muted-foreground mb-1" size={16} />
                <p className="text-2xl font-bold">{showSample ? '56' : '0'}</p>
                <p className="text-xs text-muted-foreground">Total Inquiries</p>
                {showSample && <p className="text-xs text-accent flex items-center gap-1"><FiArrowUp size={10} /> 8% this week</p>}
              </CardContent></Card>
            </div>

            {/* Views chart placeholder */}
            <Card className="shadow-md">
              <CardHeader className="pb-2"><CardTitle className="text-sm">Booth Views - Last 7 Days</CardTitle></CardHeader>
              <CardContent>
                {showSample ? (
                  <div className="flex items-end gap-2 h-32">
                    {[45, 62, 38, 71, 55, 83, 67].map((v, i) => (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1">
                        <div className="w-full rounded-t" style={{ height: `${v}%`, backgroundColor: 'hsl(160, 70%, 40%)' }} />
                        <span className="text-[10px] text-muted-foreground">{['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}</span>
                      </div>
                    ))}
                  </div>
                ) : <div className="h-32 flex items-center justify-center text-sm text-muted-foreground">No data available</div>}
              </CardContent>
            </Card>
          </>
        )}

        {role === 'vendor' && (
          <Card className="shadow-md">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Subscription Plan</CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <Label className="text-xs">Monthly</Label>
                <Switch checked={billingCycle === 'annual'} onCheckedChange={v => setBillingCycle(v ? 'annual' : 'monthly')} />
                <Label className="text-xs">Annual <Badge variant="outline" className="text-[10px] ml-1">Save 20%</Badge></Label>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-2">
                {TIERS.map(t => {
                  const price = billingCycle === 'annual' ? Math.round(t.price * 0.8) : t.price
                  return (
                    <Card key={t.name} className={`border ${TIER_COLORS[t.name] ?? 'border-border'} shadow-sm`}>
                      <CardContent className="pt-3 pb-3 space-y-1">
                        <Badge className={`text-[10px] border ${TIER_COLORS[t.name] ?? ''}`}>{t.name}</Badge>
                        <p className="text-lg font-bold">${price}<span className="text-xs text-muted-foreground font-normal">/mo</span></p>
                        <ul className="space-y-0.5">
                          {t.features.map((f, i) => (
                            <li key={i} className="text-[10px] text-muted-foreground flex items-center gap-1"><FiCheck size={8} className="text-accent" />{f}</li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {role === 'buyer' && (
          <>
            <Card className="shadow-md">
              <CardHeader className="pb-2"><CardTitle className="text-sm">Saved Vendors</CardTitle></CardHeader>
              <CardContent>
                {showSample ? (
                  <div className="space-y-2">
                    {['GreenLeaf Extracts', 'MycoPure Labs', 'Heritage Hemp Co'].map((name, i) => (
                      <div key={i} className="flex items-center gap-2 py-1">
                        <div className="w-6 h-6 rounded bg-secondary flex items-center justify-center text-xs font-bold">{name.charAt(0)}</div>
                        <span className="text-sm flex-1">{name}</span>
                        <FiBookmark size={12} className="text-accent fill-current" />
                      </div>
                    ))}
                  </div>
                ) : <p className="text-sm text-muted-foreground text-center py-4">No saved vendors</p>}
              </CardContent>
            </Card>
            <Card className="shadow-md">
              <CardHeader className="pb-2"><CardTitle className="text-sm">Spending Summary</CardTitle></CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <FiDollarSign className="text-accent" size={24} />
                  <div>
                    <p className="text-2xl font-bold">{showSample ? '$24,500' : '$0'}</p>
                    <p className="text-xs text-muted-foreground">Total this quarter</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {role === 'investor' && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <Card className="shadow-md"><CardContent className="pt-4">
                <FiActivity className="text-muted-foreground mb-1" size={16} />
                <p className="text-2xl font-bold">{showSample ? '5' : '0'}</p>
                <p className="text-xs text-muted-foreground">Active Requests</p>
              </CardContent></Card>
              <Card className="shadow-md"><CardContent className="pt-4">
                <FiTrendingUp className="text-muted-foreground mb-1" size={16} />
                <p className="text-2xl font-bold">{showSample ? '18' : '0'}</p>
                <p className="text-xs text-muted-foreground">Pipeline</p>
              </CardContent></Card>
            </div>
            <Card className="shadow-md">
              <CardHeader className="pb-2"><CardTitle className="text-sm">Investment Tracker</CardTitle></CardHeader>
              <CardContent>
                {showSample ? (
                  <div className="space-y-3">
                    {[{ name: 'GreenLeaf Extracts', status: 'Due Diligence', progress: 65 }, { name: 'Fungi Forward', status: 'Term Sheet', progress: 40 }, { name: 'Heritage Hemp Co', status: 'Closed', progress: 100 }].map((item, i) => (
                      <div key={i} className="space-y-1">
                        <div className="flex justify-between text-xs"><span>{item.name}</span><Badge variant="outline" className="text-[10px]">{item.status}</Badge></div>
                        <Progress value={item.progress} className="h-1.5" />
                      </div>
                    ))}
                  </div>
                ) : <p className="text-sm text-muted-foreground text-center py-4">No investments tracked</p>}
              </CardContent>
            </Card>
          </>
        )}

        {role === 'admin' && (
          <>
            <div className="grid grid-cols-3 gap-3">
              <Card className="shadow-md"><CardContent className="pt-4 text-center">
                <p className="text-xl font-bold text-accent">{showSample ? '128' : '0'}</p>
                <p className="text-xs text-muted-foreground">Approved</p>
              </CardContent></Card>
              <Card className="shadow-md"><CardContent className="pt-4 text-center">
                <p className="text-xl font-bold text-amber-400">{showSample ? '7' : '0'}</p>
                <p className="text-xs text-muted-foreground">Pending</p>
              </CardContent></Card>
              <Card className="shadow-md"><CardContent className="pt-4 text-center">
                <p className="text-xl font-bold text-red-400">{showSample ? '7' : '0'}</p>
                <p className="text-xs text-muted-foreground">Rejected</p>
              </CardContent></Card>
            </div>
          </>
        )}

        {/* Activity Timeline */}
        <Card className="shadow-md">
          <CardHeader className="pb-2"><CardTitle className="text-sm">Activity Timeline</CardTitle></CardHeader>
          <CardContent>
            {showSample ? (
              <div className="space-y-3">
                {[
                  { text: 'New inquiry received from BulkBuy Corp', time: '2 min ago', icon: <FiInbox size={12} /> },
                  { text: 'Booth views milestone: 3,500 reached', time: '1 hr ago', icon: <FiEye size={12} /> },
                  { text: 'Heritage Hemp Co verified', time: '3 hr ago', icon: <FiCheck size={12} /> },
                  { text: 'Monthly analytics report generated', time: '1 day ago', icon: <FiBarChart2 size={12} /> },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="mt-0.5 w-6 h-6 rounded-full bg-secondary flex items-center justify-center text-muted-foreground">{item.icon}</div>
                    <div>
                      <p className="text-xs">{item.text}</p>
                      <p className="text-[10px] text-muted-foreground">{item.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : <p className="text-sm text-muted-foreground text-center py-4">No activity recorded</p>}
          </CardContent>
        </Card>
      </div>
    </ScrollArea>
  )
}

export default function TradeSection({ role, showSample, activeSubTab, selectedVendorId }: TradeSectionProps) {
  if (activeSubTab === 'messages') {
    return <MessagesPanel showSample={showSample} selectedVendorId={selectedVendorId} />
  }
  return <DashboardPanel role={role} showSample={showSample} />
}
