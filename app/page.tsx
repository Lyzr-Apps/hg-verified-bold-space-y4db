'use client'

import React, { useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { FiHome, FiSearch, FiMessageSquare, FiBarChart2, FiUser, FiBell, FiShield, FiEdit2, FiSettings, FiCheckCircle, FiZap } from 'react-icons/fi'

import HomeSection from './sections/HomeSection'
import DiscoverSection from './sections/DiscoverSection'
import TradeSection from './sections/TradeSection'
import AdminSection from './sections/AdminSection'

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

const AGENT_INFO = [
  { id: '69a375fa5d446100f182a96b', name: 'Verification Assistant', purpose: 'AI document review for vendor verification' },
  { id: '69a375fac09292a31f7070ad', name: 'Booth Optimizer', purpose: 'Scores and optimizes vendor booth content' },
  { id: '69a375fb3b5e8b913b82c65b', name: 'Deal Inquiry', purpose: 'Drafts professional inquiry messages' },
]

type TabKey = 'home' | 'discover' | 'messages' | 'dashboard' | 'profile'

export default function Page() {
  const [activeTab, setActiveTab] = useState<TabKey>('home')
  const [role, setRole] = useState<string>('vendor')
  const [showSample, setShowSample] = useState(false)
  const [selectedVendorId, setSelectedVendorId] = useState<string | null>(null)
  const [profileSubTab, setProfileSubTab] = useState<'settings' | 'booth-editor' | 'admin'>('settings')

  const handleNavigate = useCallback((tab: string, vendorId?: string) => {
    if (tab === 'discover') {
      setActiveTab('discover')
      if (vendorId) setSelectedVendorId(vendorId)
    } else if (tab === 'messages') {
      setActiveTab('messages')
      if (vendorId) setSelectedVendorId(vendorId)
    } else {
      setActiveTab(tab as TabKey)
    }
  }, [])

  const handleOpenMessages = useCallback((vendorId: string) => {
    setSelectedVendorId(vendorId)
    setActiveTab('messages')
  }, [])

  const tabs: Array<{ key: TabKey; label: string; icon: React.ReactNode }> = [
    { key: 'home', label: 'Home', icon: <FiHome size={18} /> },
    { key: 'discover', label: 'Discover', icon: <FiSearch size={18} /> },
    { key: 'messages', label: 'Messages', icon: <FiMessageSquare size={18} /> },
    { key: 'dashboard', label: 'Dashboard', icon: <FiBarChart2 size={18} /> },
    { key: 'profile', label: 'Profile', icon: <FiUser size={18} /> },
  ]

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground flex flex-col font-sans" style={{ letterSpacing: '-0.01em', lineHeight: '1.5' }}>
        {/* Header */}
        <header className="flex items-center justify-between px-4 py-3 border-b border-border bg-card/80 backdrop-blur-md sticky top-0 z-40">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm" style={{ backgroundColor: '#39FF14', color: '#0a0a0a' }}>hG</div>
            <div>
              <h1 className="text-sm font-bold tracking-tight">hG Verified</h1>
              <p className="text-[10px] text-muted-foreground">B2B Trade Network</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <Label className="text-[10px] text-muted-foreground">Sample</Label>
              <Switch checked={showSample} onCheckedChange={setShowSample} />
            </div>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0 relative">
              <FiBell size={16} />
              {showSample && <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full text-[8px] flex items-center justify-center font-bold" style={{ backgroundColor: '#39FF14', color: '#0a0a0a' }}>3</span>}
            </Button>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-hidden relative">
          <div className={activeTab === 'home' ? 'h-full' : 'hidden'}>
            <HomeSection role={role} showSample={showSample} onNavigate={handleNavigate} />
          </div>
          <div className={activeTab === 'discover' ? 'h-full' : 'hidden'}>
            <DiscoverSection showSample={showSample} onOpenMessages={handleOpenMessages} />
          </div>
          <div className={activeTab === 'messages' ? 'h-full' : 'hidden'}>
            <TradeSection role={role} showSample={showSample} activeSubTab="messages" selectedVendorId={selectedVendorId} />
          </div>
          <div className={activeTab === 'dashboard' ? 'h-full' : 'hidden'}>
            <TradeSection role={role} showSample={showSample} activeSubTab="dashboard" />
          </div>
          <div className={activeTab === 'profile' ? 'h-full' : 'hidden'}>
            <ScrollArea className="h-full">
              <div className="p-4 pb-24 space-y-4">
                {/* Role Selector */}
                <Card className="shadow-md">
                  <CardHeader className="pb-2"><CardTitle className="text-sm">Your Role</CardTitle></CardHeader>
                  <CardContent>
                    <Select value={role} onValueChange={setRole}>
                      <SelectTrigger className="text-sm"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="vendor">Vendor</SelectItem>
                        <SelectItem value="buyer">Buyer</SelectItem>
                        <SelectItem value="investor">Investor</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-[10px] text-muted-foreground mt-2">Switch roles to preview different experiences</p>
                  </CardContent>
                </Card>

                {/* Profile Sub-tabs */}
                <Tabs value={profileSubTab} onValueChange={v => setProfileSubTab(v as typeof profileSubTab)}>
                  <TabsList className="w-full">
                    <TabsTrigger value="settings" className="flex-1 text-xs"><FiSettings size={12} className="mr-1" /> Settings</TabsTrigger>
                    {(role === 'vendor') && <TabsTrigger value="booth-editor" className="flex-1 text-xs"><FiEdit2 size={12} className="mr-1" /> Booth</TabsTrigger>}
                    {(role === 'admin') && <TabsTrigger value="admin" className="flex-1 text-xs"><FiShield size={12} className="mr-1" /> Admin</TabsTrigger>}
                  </TabsList>
                  <TabsContent value="settings" className="mt-3">
                    <Card className="shadow-md">
                      <CardContent className="pt-4 space-y-3">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center text-lg font-bold">{role.charAt(0).toUpperCase()}</div>
                          <div>
                            <p className="text-sm font-semibold">{showSample ? (role === 'vendor' ? 'GreenLeaf Extracts' : role === 'buyer' ? 'BulkBuy Corp' : role === 'investor' ? 'Verde Capital' : 'Admin User') : 'Your Account'}</p>
                            <Badge className="text-[10px]" variant="outline">{role.charAt(0).toUpperCase() + role.slice(1)}</Badge>
                          </div>
                        </div>
                        <Separator />
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between"><span className="text-muted-foreground">Email</span><span>{showSample ? 'user@example.com' : '--'}</span></div>
                          <div className="flex justify-between"><span className="text-muted-foreground">Member since</span><span>{showSample ? 'Jan 2024' : '--'}</span></div>
                          <div className="flex justify-between"><span className="text-muted-foreground">Verification</span>
                            {showSample ? <Badge className="bg-emerald-900/50 text-emerald-400 border border-emerald-700 text-[10px]"><FiCheckCircle size={8} className="mr-0.5" /> Verified</Badge> : <span className="text-muted-foreground">--</span>}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                  <TabsContent value="booth-editor" className="mt-3">
                    <div className="h-[60vh]">
                      <AdminSection showSample={showSample} activeSubTab="booth-editor" />
                    </div>
                  </TabsContent>
                  <TabsContent value="admin" className="mt-3">
                    <div className="h-[60vh]">
                      <AdminSection showSample={showSample} activeSubTab="verification" />
                    </div>
                  </TabsContent>
                </Tabs>

                {/* Agent Info */}
                <Card className="shadow-md">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs flex items-center gap-1">
                      <FiZap size={12} className="text-accent" /> AI Agents Powering This Platform
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {AGENT_INFO.map(agent => (
                      <div key={agent.id} className="flex items-center gap-2 py-1 border-b border-border last:border-0">
                        <div className="w-1.5 h-1.5 rounded-full bg-accent flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold">{agent.name}</p>
                          <p className="text-[10px] text-muted-foreground truncate">{agent.purpose}</p>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </ScrollArea>
          </div>
        </main>

        {/* Bottom Tab Navigation */}
        <nav className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-md border-t border-border z-50">
          <div className="flex items-center justify-around py-2">
            {tabs.map(tab => (
              <button key={tab.key} onClick={() => setActiveTab(tab.key)} className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg transition-colors ${activeTab === tab.key ? 'text-accent' : 'text-muted-foreground hover:text-foreground'}`}>
                {tab.icon}
                <span className="text-[10px] font-medium">{tab.label}</span>
                {activeTab === tab.key && <div className="w-4 h-0.5 rounded-full" style={{ backgroundColor: '#39FF14' }} />}
              </button>
            ))}
          </div>
        </nav>
      </div>
    </ErrorBoundary>
  )
}
