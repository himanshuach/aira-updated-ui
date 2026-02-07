import React, { useState, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import { 
  Plus, 
  Search, 
  MessageSquare, 
  Mail, 
  Calendar, 
  Bell, 
  Settings, 
  Activity, 
  CheckCircle2, 
  Clock, 
  Zap,
  ToggleLeft,
  ToggleRight,
  ShieldCheck,
  Bot,
  ChevronRight,
  TrendingUp,
  Cpu,
  Layers,
  Globe,
  Hash,
  Filter,
  Users,
  Lock,
  Eye,
  ShieldAlert,
  Server,
  CloudLightning,
  Workflow
} from 'lucide-react';
import { create } from 'zustand';
import { 
  QueryClient, 
  QueryClientProvider, 
} from '@tanstack/react-query';
import { z } from 'zod';
import { GoogleGenAI, Type } from "@google/genai";

// --- Types & Schemas ---
const RuleSchema = z.object({
  id: z.string(),
  name: z.string(),
  trigger: z.string(),
  action: z.string(),
  isActive: z.boolean(),
  category: z.enum(['whatsapp', 'email', 'calendar', 'general', 'slack', 'notion']),
  lastRun: z.string().optional(),
});

type Rule = z.infer<typeof RuleSchema>;

interface LogEntry {
  id: string;
  timestamp: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'alert';
}

interface AiraStats {
  messagesProcessed: number;
  timeSaved: string;
  activeIntegrations: number;
  threatsBlocked: number;
}

// --- Store (Zustand) ---
interface AiraStore {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  rules: Rule[];
  logs: LogEntry[];
  addRule: (rule: Rule) => void;
  toggleRule: (id: string) => void;
  stats: AiraStats;
}

const useAiraStore = create<AiraStore>((set) => ({
  activeTab: 'dashboard',
  setActiveTab: (tab) => set({ activeTab: tab }),
  rules: [
    { id: '1', name: 'Family Summarizer', trigger: 'Group "Family" exceeds 20 unread', action: 'Send 3-bullet summary to private DM', isActive: true, category: 'whatsapp', lastRun: '12m ago' },
    { id: '2', name: 'VIP Email Watcher', trigger: 'Email from @investor.com', action: 'WhatsApp me with priority alert', isActive: true, category: 'email', lastRun: '1h ago' },
    { id: '3', name: 'Conflict Resolver', trigger: 'Calendar conflict detected', action: 'Auto-reschedule lower priority item', isActive: true, category: 'calendar', lastRun: 'Yesterday' },
    { id: '4', name: 'Invoice Filing', trigger: 'Attachment with "Invoice" in Gmail', action: 'Save to Finance folder in Drive', isActive: false, category: 'email', lastRun: 'Never' },
    { id: '5', name: 'Morning Pulse', trigger: '9:00 AM Daily', action: 'Aggregate Slack mentions and Calendar events', isActive: true, category: 'general', lastRun: '3h ago' },
    { id: '6', name: 'Notion Sync', trigger: 'New task in WhatsApp', action: 'Add to Notion "Inbox" database', isActive: true, category: 'notion', lastRun: '45m ago' }
  ],
  logs: [
    { id: '1', timestamp: '12:45 PM', message: 'Syncing WhatsApp "Founders" group... 14 messages analyzed.', type: 'info' },
    { id: '2', timestamp: '11:20 AM', message: 'Detected meeting overlap for Thursday. Suggestion sent to WhatsApp.', type: 'warning' },
    { id: '3', timestamp: '10:00 AM', message: 'Email from "Apple Support" filtered as secondary.', type: 'success' },
    { id: '4', timestamp: '09:02 AM', message: 'Daily Morning Brief generated and delivered.', type: 'success' },
    { id: '5', timestamp: '08:15 AM', message: 'External API "WhatsApp Bridge" re-authenticated.', type: 'info' },
    { id: '6', timestamp: '07:30 AM', message: 'Anomaly detected in Gmail login. Location: Lisbon. Blocking access.', type: 'alert' }
  ],
  stats: {
    messagesProcessed: 1422,
    timeSaved: '4h 12m',
    activeIntegrations: 8,
    threatsBlocked: 3
  },
  addRule: (rule) => set((state) => ({ rules: [rule, ...state.rules] })),
  toggleRule: (id) => set((state) => ({
    rules: state.rules.map(r => r.id === id ? { ...r, isActive: !r.isActive } : r)
  }))
}));

// --- Gemini Integration ---
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const parseRuleWithAI = async (prompt: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: `Analyze this automation request: "${prompt}". 
    Create a functional JSON rule with: name (catchy), trigger (condition), action (result), and category (one of: whatsapp, email, calendar, general, slack, notion).`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          trigger: { type: Type.STRING },
          action: { type: Type.STRING },
          category: { type: Type.STRING, enum: ['whatsapp', 'email', 'calendar', 'general', 'slack', 'notion'] }
        },
        required: ["name", "trigger", "action", "category"]
      }
    }
  });
  return JSON.parse(response.text || '{}');
};

// --- Sub-components ---

const StatCard = ({ label, value, icon: Icon, color }: { label: string, value: string | number, icon: any, color: string }) => (
  <div className="glass border border-white/5 p-6 rounded-2xl relative overflow-hidden group">
    <div className={`absolute -right-4 -bottom-4 opacity-5 text-${color}-500/10 group-hover:scale-110 transition-transform`}>
      <Icon size={120} />
    </div>
    <div className="flex justify-between items-start mb-4 relative z-10">
      <div className={`p-2 rounded-lg bg-${color}-500/10 text-${color}-400 shadow-lg shadow-${color}-900/10`}>
        <Icon size={18} />
      </div>
      <span className="text-[10px] font-bold text-neutral-600 uppercase tracking-[0.1em]">Real-time</span>
    </div>
    <div className="text-3xl font-black text-white mb-1 relative z-10">{value}</div>
    <div className="text-xs text-neutral-500 font-semibold relative z-10">{label}</div>
  </div>
);

const ViewHeader = ({ title, subtitle, icon: Icon }: { title: string, subtitle: string, icon?: any }) => (
  <header className="mb-10 animate-in fade-in slide-in-from-left-4 duration-700">
    <div className="flex items-center gap-2 text-purple-500 font-bold text-[10px] uppercase tracking-[0.4em] mb-4">
      {Icon && <Icon size={14} className="aira-pulse" />} Integrations / {title}
    </div>
    <h1 className="text-5xl font-black text-white tracking-tighter mb-3">{title}</h1>
    <p className="text-neutral-500 text-lg font-medium leading-relaxed max-w-2xl">{subtitle}</p>
  </header>
);

const WhatsAppView = () => (
  <div className="animate-in fade-in slide-in-from-bottom-6 duration-500">
    <ViewHeader 
      title="WhatsApp Manager" 
      subtitle="Connected to Aira Bridge v2. Active listeners on 12 groups. Intelligent filtering enabled for high-frequency threads."
      icon={MessageSquare}
    />
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
      <StatCard label="Unread Analyzed" value="1,204" icon={Hash} color="purple" />
      <StatCard label="Managed Groups" value="12" icon={Users} color="emerald" />
      <StatCard label="Spam Filtered" value="84" icon={ShieldAlert} color="red" />
    </div>
    <div className="glass border border-white/5 rounded-3xl p-8">
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-xl font-bold text-white flex items-center gap-3">
          <MessageSquare size={20} className="text-purple-500" /> Managed Threads
        </h3>
        <button className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-[10px] font-bold uppercase tracking-widest text-neutral-400">Scan New Groups</button>
      </div>
      <div className="space-y-4">
        {['Founders & Seeders', 'Family Logistics', 'Neighborhood Watch', 'Beta Testing Group'].map((group, i) => (
          <div key={i} className="flex items-center justify-between p-5 bg-white/[0.02] rounded-2xl border border-white/5 hover:border-purple-500/20 transition-all cursor-pointer group">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-600/20 rounded-xl flex items-center justify-center text-purple-400 font-black text-lg">
                {group[0]}
              </div>
              <div>
                <div className="font-bold text-white group-hover:text-purple-400 transition-colors">{group}</div>
                <div className="text-xs text-neutral-500 font-medium">Synced 2m ago • {i * 7 + 3} new messages analyzed</div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex -space-x-2">
                {[1, 2, 3].map(j => <div key={j} className="w-6 h-6 rounded-full border-2 border-[#050505] bg-neutral-800" />)}
              </div>
              <ChevronRight size={18} className="text-neutral-700 group-hover:text-purple-500 transition-colors" />
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const EmailView = () => (
  <div className="animate-in fade-in slide-in-from-bottom-6 duration-500">
    <ViewHeader 
      title="Email Inbox" 
      subtitle="Monitoring Gmail, Outlook, and custom IMAP. Auto-categorization is currently handling 92% of all incoming traffic."
      icon={Mail}
    />
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
      <div className="glass border border-white/5 p-10 rounded-3xl flex items-center gap-8">
        <div className="w-20 h-20 bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-400 shadow-2xl shadow-blue-500/5">
          <Filter size={40} />
        </div>
        <div>
          <div className="text-4xl font-black text-white">96.8%</div>
          <div className="text-sm text-neutral-500 font-bold uppercase tracking-widest">Spam Defense Rate</div>
        </div>
      </div>
      <div className="glass border border-white/5 p-10 rounded-3xl flex items-center gap-8">
        <div className="w-20 h-20 bg-purple-500/10 rounded-2xl flex items-center justify-center text-purple-400 shadow-2xl shadow-purple-500/5">
          <Workflow size={40} />
        </div>
        <div>
          <div className="text-4xl font-black text-white">14</div>
          <div className="text-sm text-neutral-500 font-bold uppercase tracking-widest">Auto-replies Today</div>
        </div>
      </div>
    </div>
    <div className="glass border border-white/5 rounded-3xl p-10">
      <h3 className="text-xl font-bold mb-8 text-white">Current Inbox Rules</h3>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[
          { label: 'Summarize Investor Updates', status: 'Active' },
          { label: 'Auto-file Tax Receipts', status: 'Learning' },
          { label: 'Alert on AWS Billing Spikes', status: 'Active' },
          { label: 'Filter Marketing Newsletters', status: 'Paused' }
        ].map((item, i) => (
          <div key={i} className="p-6 bg-white/[0.03] rounded-2xl flex items-center justify-between border border-white/5">
            <div>
              <div className="font-bold text-neutral-200">{item.label}</div>
              <div className="text-[10px] text-neutral-600 font-black uppercase tracking-[0.2em] mt-1">Rule ID: EM-0{i+1}</div>
            </div>
            <div className="flex items-center gap-4">
              <span className={`text-[9px] font-black uppercase tracking-[0.2em] ${item.status === 'Active' ? 'text-emerald-500' : 'text-neutral-600'}`}>{item.status}</span>
              <ToggleRight className={item.status === 'Active' ? 'text-purple-500' : 'text-neutral-700'} size={32} />
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const CalendarView = () => (
  <div className="animate-in fade-in slide-in-from-bottom-6 duration-500">
    <ViewHeader 
      title="Calendar Pulse" 
      subtitle="Aira is coordinating your professional and personal schedules. Conflict resolution is currently automated."
      icon={Calendar}
    />
    <div className="glass border border-white/5 rounded-3xl p-10 mb-10">
      <div className="flex items-center justify-between mb-10">
        <h3 className="text-2xl font-black text-white">Upcoming Events</h3>
        <div className="flex gap-2">
          {['Day', 'Week', 'Month'].map(t => <button key={t} className="px-4 py-2 bg-white/5 rounded-lg text-xs font-bold text-neutral-500 hover:text-white transition-colors">{t}</button>)}
        </div>
      </div>
      <div className="space-y-6">
        {[
          { time: '14:00', event: 'Product Sync w/ Founders', type: 'Work', attendees: 4 },
          { time: '15:30', event: 'Internal Review (Conflict Resolved)', type: 'AI Fixed', attendees: 2 },
          { time: '19:00', event: 'Dinner w/ Family', type: 'Personal', attendees: 3 }
        ].map((item, i) => (
          <div key={i} className="flex gap-8 p-6 bg-white/[0.02] rounded-2xl border border-white/5 items-center group hover:bg-white/[0.04] transition-all">
            <div className="text-2xl font-black text-purple-500 w-24 tabular-nums">{item.time}</div>
            <div className="flex-1">
              <div className="font-bold text-white text-lg group-hover:text-purple-300 transition-colors">{item.event}</div>
              <div className="text-xs text-neutral-500 mt-1 flex items-center gap-2">
                <Users size={12} /> {item.attendees} Participants • <Clock size={12} /> 45m duration
              </div>
            </div>
            <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${item.type === 'Work' ? 'bg-blue-500/10 text-blue-400' : item.type === 'AI Fixed' ? 'bg-purple-500/10 text-purple-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
              {item.type}
            </span>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const SecurityView = () => (
  <div className="animate-in fade-in slide-in-from-bottom-6 duration-500">
    <ViewHeader 
      title="Security Protocol" 
      subtitle="End-to-end encryption active. Threat detection system monitoring all incoming data payloads."
      icon={ShieldCheck}
    />
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
      <div className="glass border border-white/5 rounded-3xl p-10">
        <h3 className="text-xl font-bold mb-10 text-white flex items-center gap-3">
          <Lock size={20} className="text-purple-500" /> Active Defenses
        </h3>
        <div className="space-y-8">
          {[
            { title: 'Zero-Knowledge Logs', desc: 'Metadata is anonymized before cloud sync.', active: true },
            { title: 'Payload Interception', desc: 'Scan all incoming links for phishing signatures.', active: true },
            { title: 'Biometric Confirmation', desc: 'FaceID required for financial actions.', active: false }
          ].map((item, i) => (
            <div key={i} className="flex justify-between items-center group">
              <div>
                <div className="font-bold text-white group-hover:text-purple-400 transition-colors">{item.title}</div>
                <div className="text-xs text-neutral-500 mt-1">{item.desc}</div>
              </div>
              <button className="transition-transform active:scale-95">
                {item.active ? <ToggleRight className="text-purple-500" size={36} /> : <ToggleLeft className="text-neutral-700" size={36} />}
              </button>
            </div>
          ))}
        </div>
      </div>
      <div className="glass border border-white/5 rounded-3xl p-10">
        <h3 className="text-xl font-bold mb-8 text-white flex items-center gap-3">
          <ShieldAlert size={20} className="text-red-500" /> Integrity Log
        </h3>
        <div className="space-y-4">
          {[
            { msg: 'Unauthorized sync attempt blocked', time: '1h ago', level: 'Critical' },
            { msg: 'Suspicious email metadata purged', time: '4h ago', level: 'Medium' },
            { msg: 'Session expired: Lisbon, PT', time: 'Yesterday', level: 'Info' }
          ].map((item, i) => (
            <div key={i} className="p-5 bg-white/[0.02] border border-white/5 rounded-2xl flex items-center justify-between hover:bg-red-500/5 transition-colors">
              <div>
                <div className="text-sm font-bold text-neutral-200">{item.msg}</div>
                <div className="text-[10px] text-neutral-600 mt-1 uppercase font-bold tracking-widest">{item.time}</div>
              </div>
              <span className={`text-[10px] font-black uppercase tracking-tighter ${item.level === 'Critical' ? 'text-red-500' : 'text-neutral-500'}`}>{item.level}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

const SettingsView = () => (
  <div className="animate-in fade-in slide-in-from-bottom-6 duration-500">
    <ViewHeader 
      title="Control Center" 
      subtitle="Refine Aira's core processing parameters and global identity settings."
      icon={Settings}
    />
    <div className="glass border border-white/5 rounded-3xl p-10 max-w-4xl">
      <div className="space-y-12">
        <section>
          <div className="flex items-center gap-4 mb-8">
            <div className="p-2 bg-purple-500/10 rounded-lg text-purple-400"><Cpu size={20} /></div>
            <h4 className="text-sm font-black uppercase text-neutral-400 tracking-[0.3em]">AI Engine v2.5</h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="space-y-3">
              <label className="text-xs font-bold text-neutral-500 uppercase tracking-widest">Model Persona</label>
              <select className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 text-white outline-none focus:ring-2 focus:ring-purple-500/30 appearance-none">
                <option>Professional Concierge</option>
                <option>Invisible Shadow</option>
                <option>Detailed Assistant</option>
              </select>
            </div>
            <div className="space-y-3">
              <label className="text-xs font-bold text-neutral-500 uppercase tracking-widest">Processing Priority</label>
              <select className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 text-white outline-none focus:ring-2 focus:ring-purple-500/30 appearance-none">
                <option>Real-time (Turbo)</option>
                <option>Batch (Conservative)</option>
              </select>
            </div>
          </div>
        </section>
        
        <div className="pt-12 border-t border-white/5 flex justify-end gap-6">
          <button className="px-8 py-4 bg-white/5 hover:bg-white/10 rounded-2xl font-black text-xs text-neutral-500 uppercase tracking-widest transition-all">Factory Reset</button>
          <button className="px-12 py-4 bg-purple-600 hover:bg-purple-500 rounded-2xl font-black text-xs text-white uppercase tracking-widest shadow-xl shadow-purple-900/20 transition-all active:scale-95">Save Config</button>
        </div>
      </div>
    </div>
  </div>
);

// --- Main Components ---

const Sidebar = () => {
  const { activeTab, setActiveTab } = useAiraStore();
  
  return (
    <aside className="w-20 border-r border-white/5 bg-black h-screen flex flex-col items-center py-10 fixed left-0 top-0 z-50">
      <div className="mb-14 group cursor-pointer relative" title="Aira Identity System">
        <div className="w-14 h-14 bg-purple-600 rounded-2xl flex items-center justify-center aira-pulse shadow-[0_0_30px_rgba(168,85,247,0.3)] group-hover:scale-105 transition-transform duration-500">
          <Bot className="text-white" size={32} />
        </div>
        <div className="absolute -right-1 -top-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-black" />
      </div>
      
      <nav className="flex-1 flex flex-col gap-6" role="menubar">
        <SidebarIcon icon={<Activity size={24} />} active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} tooltip="Dash" />
        <SidebarIcon icon={<Zap size={24} />} active={activeTab === 'autopilot'} onClick={() => setActiveTab('autopilot')} tooltip="Rules" />
        <SidebarIcon icon={<MessageSquare size={24} />} active={activeTab === 'whatsapp'} onClick={() => setActiveTab('whatsapp')} tooltip="WhatsApp" />
        <SidebarIcon icon={<Mail size={24} />} active={activeTab === 'email'} onClick={() => setActiveTab('email')} tooltip="Mail" />
        <SidebarIcon icon={<Calendar size={24} />} active={activeTab === 'calendar'} onClick={() => setActiveTab('calendar')} tooltip="Schedule" />
      </nav>

      <div className="mt-auto flex flex-col gap-6">
        <SidebarIcon icon={<ShieldCheck size={24} />} active={activeTab === 'security'} onClick={() => setActiveTab('security')} tooltip="Safety" />
        <SidebarIcon icon={<Settings size={24} />} active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} tooltip="Control" />
      </div>
    </aside>
  );
};

const SidebarIcon = ({ icon, active, onClick, tooltip }: { icon: React.ReactNode, active: boolean, onClick: () => void, tooltip: string }) => (
  <button 
    onClick={onClick}
    title={tooltip}
    className={`w-14 h-14 flex items-center justify-center rounded-2xl transition-all relative group outline-none ${
      active 
        ? 'bg-purple-600/10 text-purple-400 border border-purple-500/20 shadow-[inset_0_0_15px_rgba(168,85,247,0.1)]' 
        : 'text-neutral-700 hover:text-neutral-300 hover:bg-white/5'
    }`}
  >
    {icon}
    {active && <div className="absolute left-[-2px] top-1/2 -translate-y-1/2 w-1 h-8 bg-purple-500 rounded-full shadow-[0_0_10px_#a855f7]" />}
  </button>
);

const RuleItem = ({ rule }: { rule: Rule }) => {
  const toggleRule = useAiraStore(s => s.toggleRule);
  const Icon = useMemo(() => {
    switch(rule.category) {
      case 'whatsapp': return MessageSquare;
      case 'email': return Mail;
      case 'calendar': return Calendar;
      case 'notion': return Hash;
      default: return Zap;
    }
  }, [rule.category]);

  return (
    <div className={`glass border border-white/5 p-6 rounded-3xl transition-all hover:border-purple-500/30 group relative overflow-hidden ${!rule.isActive && 'opacity-40 grayscale-[0.2]'}`}>
      <div className="flex justify-between items-start relative z-10">
        <div className="flex gap-5">
          <div className={`p-4 rounded-2xl ${rule.isActive ? 'bg-purple-600/10 text-purple-400' : 'bg-neutral-800 text-neutral-600'}`}>
            <Icon size={24} />
          </div>
          <div>
            <h3 className="font-black text-white text-lg group-hover:text-purple-400 transition-colors">{rule.name}</h3>
            <p className="text-xs text-neutral-500 font-medium max-w-[220px] leading-relaxed mt-2 line-clamp-2">
              <span className="text-purple-500 font-black uppercase text-[9px] tracking-widest">Trigger</span> {rule.trigger}<br/>
              <span className="text-purple-500 font-black uppercase text-[9px] tracking-widest">Effect</span> {rule.action}
            </p>
          </div>
        </div>
        <button onClick={() => toggleRule(rule.id)} className="transition-all hover:scale-110 active:scale-95">
          {rule.isActive ? <ToggleRight className="text-purple-500" size={38} /> : <ToggleLeft className="text-neutral-700" size={38} />}
        </button>
      </div>
      <div className="mt-6 pt-6 border-t border-white/5 flex items-center justify-between text-[10px] text-neutral-600 font-black uppercase tracking-[0.2em]">
        <span className="flex items-center gap-2"><Clock size={14} /> Last run: {rule.lastRun}</span>
        <ChevronRight size={16} className="text-neutral-800 group-hover:text-white transition-colors" />
      </div>
    </div>
  );
};

const DashboardView = () => {
  const { rules, stats } = useAiraStore();
  return (
    <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-12 mb-16">
        <div className="space-y-4">
          <div className="flex items-center gap-3 text-purple-500 font-black text-[11px] uppercase tracking-[0.5em]">
            <Server size={14} className="aira-pulse" /> Cluster Node: LIS-04-A
          </div>
          <h1 className="text-7xl font-black text-white tracking-tighter leading-none">OS Dashboard</h1>
          <p className="text-neutral-500 text-xl font-medium max-w-2xl leading-relaxed">
            Your personal Aira instance is processing data across <span className="text-neutral-100">8 platforms</span>. System health is optimal at <span className="text-emerald-400">99.9%</span>.
          </p>
        </div>
        
        <div className="flex gap-4">
          <div className="glass px-8 py-5 rounded-3xl border border-white/5 flex items-center gap-5 shadow-2xl">
            <Globe className="text-purple-500 aira-pulse" size={28} />
            <div>
              <div className="text-[10px] text-neutral-600 font-black uppercase tracking-[0.2em]">Cloud Bridge</div>
              <div className="text-sm font-black text-emerald-400">Lisbon Hub</div>
            </div>
          </div>
          <button className="bg-white/5 hover:bg-white/10 p-6 rounded-3xl border border-white/5 transition-all relative group">
            <Bell size={28} className="text-neutral-500 group-hover:text-white transition-colors" />
            <div className="absolute top-5 right-5 w-3 h-3 bg-purple-500 rounded-full border-4 border-[#050505]" />
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
        <StatCard label="Total Transactions" value={stats.messagesProcessed} icon={MessageSquare} color="purple" />
        <StatCard label="Operational Savings" value={stats.timeSaved} icon={TrendingUp} color="emerald" />
        <StatCard label="Active Listeners" value={stats.activeIntegrations} icon={CloudLightning} color="blue" />
        <StatCard label="Intrusions Denied" value={stats.threatsBlocked} icon={ShieldCheck} color="red" />
      </div>

      <CommandBar />

      <div className="flex items-center justify-between mb-10">
        <h2 className="text-3xl font-black text-white flex items-center gap-4">
          <Zap size={28} className="text-purple-500" /> Active Pulse
        </h2>
        <button className="text-[11px] font-black uppercase text-neutral-500 hover:text-white transition-colors tracking-[0.3em] flex items-center gap-3">
          Manage Ecosystem <ChevronRight size={18} />
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {rules.slice(0, 4).map(rule => (
          <RuleItem key={rule.id} rule={rule} />
        ))}
      </div>
    </div>
  );
};

const CommandBar = () => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const { addRule } = useAiraStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    setLoading(true);
    try {
      const result = await parseRuleWithAI(input);
      addRule({
        id: Math.random().toString(36).substr(2, 9),
        name: result.name,
        trigger: result.trigger,
        action: result.action,
        isActive: true,
        category: result.category,
        lastRun: 'Just now'
      });
      setInput('');
    } catch (e) {
      console.error("AI Generation Error:", e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative mb-20 group">
      <form onSubmit={handleSubmit} className="relative z-10">
        <div className="absolute inset-y-0 left-8 flex items-center pointer-events-none text-neutral-600 group-focus-within:text-purple-500 transition-colors">
          {loading ? <Activity className="animate-spin" size={30} /> : <Search size={30} />}
        </div>
        <input 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Provision Aira... (e.g. 'If unread WhatsApp exceeds 50, summarize the last 10')"
          className="w-full bg-white/[0.02] border border-white/5 rounded-[32px] py-10 pl-20 pr-56 focus:outline-none focus:ring-4 focus:ring-purple-500/10 focus:bg-white/[0.05] transition-all text-2xl font-light text-white placeholder:text-neutral-700 shadow-2xl"
          disabled={loading}
        />
        <button 
          type="submit"
          className="absolute right-5 top-1/2 -translate-y-1/2 bg-purple-600 hover:bg-purple-500 text-white px-10 py-5 rounded-3xl font-black text-sm uppercase tracking-widest flex items-center gap-3 transition-all active:scale-95 disabled:opacity-50 shadow-xl shadow-purple-900/20"
          disabled={loading || !input.trim()}
        >
          {loading ? 'Analyzing...' : (
            <>
              <Zap size={20} />
              <span>Provision</span>
            </>
          )}
        </button>
      </form>
      <div className="absolute -inset-4 bg-gradient-to-r from-purple-500/5 to-blue-500/5 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
    </div>
  );
};

const ActivityFeed = () => {
  const logs = useAiraStore(s => s.logs);
  return (
    <section className="glass border border-white/5 rounded-[40px] p-10 flex flex-col h-full overflow-hidden shadow-2xl relative">
      <div className="absolute top-0 right-0 w-40 h-40 bg-purple-600/5 blur-[80px] pointer-events-none" />
      <div className="flex items-center justify-between mb-10 relative z-10">
        <h2 className="text-xl font-black text-white flex items-center gap-4">
          <Activity size={24} className="text-purple-500 aira-pulse" />
          Live Event Stream
        </h2>
        <div className="flex items-center gap-3 bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/10">
          <div className="w-2 h-2 rounded-full bg-emerald-500 aira-pulse" />
          <span className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em]">Online</span>
        </div>
      </div>
      <div className="space-y-8 overflow-y-auto pr-4 custom-scrollbar flex-1 relative z-10">
        {logs.map((log) => (
          <div key={log.id} className="relative pl-8 pb-8 border-l-2 border-white/5 last:pb-0 group">
            <div className={`absolute left-[-9px] top-1.5 w-4 h-4 rounded-full border-4 border-[#0d0d0d] shadow-lg ${
              log.type === 'success' ? 'bg-emerald-500' : 
              log.type === 'warning' ? 'bg-amber-500' : 
              log.type === 'alert' ? 'bg-red-500' : 'bg-purple-500'
            }`} />
            <div className="text-[11px] font-black font-mono text-neutral-600 mb-2 uppercase tracking-widest">{log.timestamp}</div>
            <p className="text-sm text-neutral-300 font-semibold leading-relaxed group-hover:text-white transition-colors">{log.message}</p>
          </div>
        ))}
      </div>
      <button className="mt-10 w-full py-5 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-black text-neutral-500 hover:bg-white/10 hover:text-white transition-all uppercase tracking-[0.4em] relative z-10">
        Open Kernel Logs
      </button>
    </section>
  );
};

const Dashboard = () => {
  const activeTab = useAiraStore(s => s.activeTab);
  
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <DashboardView />;
      case 'autopilot': return <div className="animate-in fade-in slide-in-from-bottom-8 duration-700"><ViewHeader title="Provisioning Hub" subtitle="Complete manual and AI control over your autonomous lifecycle rules." icon={Zap} /><CommandBar /><div className="grid grid-cols-1 md:grid-cols-2 gap-8">{useAiraStore.getState().rules.map(r => <RuleItem key={r.id} rule={r} />)}</div></div>;
      case 'whatsapp': return <WhatsAppView />;
      case 'email': return <EmailView />;
      case 'calendar': return <CalendarView />;
      case 'security': return <SecurityView />;
      case 'settings': return <SettingsView />;
      default: return <DashboardView />;
    }
  };

  return (
    <main className="min-h-screen pl-24 pt-16 pb-24 bg-[#050505] selection:bg-purple-500/40">
      <div className="max-w-[1600px] mx-auto px-12">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-16">
          <div className="xl:col-span-8">
            {renderContent()}
          </div>
          <aside className="xl:col-span-4 h-[900px] xl:h-[calc(100vh-160px)] sticky top-20">
            <ActivityFeed />
          </aside>
        </div>
      </div>
    </main>
  );
};

// --- App Bootstrap ---
const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="bg-[#050505] min-h-screen">
        <Sidebar />
        <Dashboard />
      </div>
    </QueryClientProvider>
  );
}

const root = createRoot(document.getElementById('root')!);
root.render(<App />);
